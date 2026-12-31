from __future__ import annotations

from dataclasses import dataclass
from time import monotonic
from datetime import date, datetime, time, timedelta
from typing import Iterable

from .models import (
    AppointmentRequest,
    ArrangeApprovedAppointmentsRequest,
    ArrangeApprovedAppointmentsResponse,
    AssignmentProposal,
    CancelledAppointment,
    ExistingAppointment,
    FacultyAvailabilityWindow,
    ReassignCancelledAppointmentRequest,
    ReassignCancelledAppointmentResponse,
    ReassignmentSuggestion,
    StudentAvailabilityWindow,
    UnscheduledRequest,
)


NON_BLOCKING_STATUSES = {"cancelled", "rejected"}
PRIORITY_RANK = {"high": 0, "medium": 1, "low": 2}
# how long the search may keep improving on the first arrangement it finds
TIME_BUDGET_SECONDS = 2.0


@dataclass(frozen=True)
class Slot:
    faculty_id: str
    student_id: str
    request_id: str
    date: date
    time_start: str
    time_end: str
    score: int
    explanation: str


def time_to_minutes(value: str) -> int:
    hh, mm = value[:5].split(":")
    return int(hh) * 60 + int(mm)


def minutes_to_time(total_minutes: int) -> str:
    hh = total_minutes // 60
    mm = total_minutes % 60
    return f"{hh:02d}:{mm:02d}:00"


def overlaps(a_start: str, a_end: str, b_start: str, b_end: str) -> bool:
    return a_start < b_end and a_end > b_start


def iter_dates(start: date, end: date) -> Iterable[date]:
    cursor = start
    while cursor <= end:
        yield cursor
        cursor += timedelta(days=1)


def window_matches(window: FacultyAvailabilityWindow | StudentAvailabilityWindow, target: date) -> bool:
    return (window.date == target) if window.date else window.day_of_week == target.weekday()


def slot_inside_window(target_date: date, start_time: str, end_time: str, windows: list[FacultyAvailabilityWindow | StudentAvailabilityWindow]) -> bool:
    for window in windows:
        if not window_matches(window, target_date):
            continue
        if window.start_time <= start_time and window.end_time >= end_time:
            return True
    return False


def build_busy_maps(existing_appointments: list[ExistingAppointment]) -> tuple[dict[tuple[str, date], list[tuple[str, str]]], dict[tuple[str, date], list[tuple[str, str]]]]:
    faculty_busy: dict[tuple[str, date], list[tuple[str, str]]] = {}
    student_busy: dict[tuple[str, date], list[tuple[str, str]]] = {}

    for appointment in existing_appointments:
        if appointment.status.lower() in NON_BLOCKING_STATUSES:
            continue

        faculty_busy.setdefault((appointment.faculty_id, appointment.date), []).append(
            (appointment.time_start, appointment.time_end)
        )
        student_busy.setdefault((appointment.student_id, appointment.date), []).append(
            (appointment.time_start, appointment.time_end)
        )

    return faculty_busy, student_busy


def is_conflicting(busy_ranges: list[tuple[str, str]], start_time: str, end_time: str) -> bool:
    return any(overlaps(existing_start, existing_end, start_time, end_time) for existing_start, existing_end in busy_ranges)


def generate_request_slots(
    request: AppointmentRequest,
    faculty_windows: list[FacultyAvailabilityWindow],
    student_windows: list[StudentAvailabilityWindow],
    faculty_busy: dict[tuple[str, date], list[tuple[str, str]]],
    student_busy: dict[tuple[str, date], list[tuple[str, str]]],
    slot_minutes: int,
) -> list[Slot]:
    student_has_constraints = bool(student_windows)
    slots: list[Slot] = []
    duration = request.duration_minutes

    for target_date in iter_dates(request.earliest_date, request.latest_date):
        if not any(window_matches(window, target_date) for window in faculty_windows):
            continue

        day_windows = [window for window in faculty_windows if window_matches(window, target_date)]
        for window in day_windows:
            cursor = time_to_minutes(window.start_time)
            latest = time_to_minutes(window.end_time)

            while cursor + duration <= latest:
                end_minutes = cursor + duration
                time_start = minutes_to_time(cursor)
                time_end = minutes_to_time(end_minutes)

                if student_has_constraints and not slot_inside_window(target_date, time_start, time_end, student_windows):
                    cursor += slot_minutes
                    continue

                if is_conflicting(faculty_busy.get((request.faculty_id, target_date), []), time_start, time_end):
                    cursor += slot_minutes
                    continue

                if is_conflicting(student_busy.get((request.student_id, target_date), []), time_start, time_end):
                    cursor += slot_minutes
                    continue

                preferred = target_date in request.preferred_dates
                days_out = (target_date - request.earliest_date).days
                # lower is better: earliest slot, unless a preferred date (and time) was given
                score = days_out * 1440 + cursor
                if request.preferred_dates and not preferred:
                    score += 1_000_000
                if request.preferred_time:
                    score += abs(cursor - time_to_minutes(request.preferred_time)) * 100

                explanation = (
                    "Kept the requested date and time"
                    if preferred and request.preferred_time and time_start[:5] == request.preferred_time[:5]
                    else "Moved to the closest free time on the preferred date"
                    if preferred
                    else "Earliest free slot within faculty availability"
                )

                slots.append(
                    Slot(
                        faculty_id=request.faculty_id,
                        student_id=request.student_id,
                        request_id=request.request_id,
                        date=target_date,
                        time_start=time_start,
                        time_end=time_end,
                        score=score,
                        explanation=explanation,
                    )
                )
                cursor += slot_minutes

    return sorted(slots, key=lambda slot: (slot.score, slot.date.isoformat(), slot.time_start))


def clashes(a: Slot, b: Slot) -> bool:
    """Two proposals clash if they overlap and share the faculty member or the student."""
    return (
        a.date == b.date
        and (a.faculty_id == b.faculty_id or a.student_id == b.student_id)
        and overlaps(a.time_start, a.time_end, b.time_start, b.time_end)
    )


def search(requests: list[AppointmentRequest], candidate_slots: dict[str, list[Slot]]) -> tuple[dict[str, Slot], bool, int]:
    """
    Backtracking search over the constraint satisfaction problem:
      variables   = requests
      domains     = their candidate slots (already inside availability and clear of existing bookings)
      constraints = no two assigned slots may clash
    A request may be left unassigned. The best arrangement places the most high priority
    requests, then medium, then low, and among those has the lowest total score.

    Uses the most-constrained-variable heuristic, forward checking and branch and bound.
    Returns (assignment, whether the search finished, nodes explored).
    """
    ranks = {r.request_id: PRIORITY_RANK[r.priority] for r in requests}
    deadline = monotonic() + TIME_BUDGET_SECONDS
    best: dict[str, Slot] = {}
    best_key: tuple[int, int, int, int] = (0, 0, 0, 0)  # placed per priority, then -score
    nodes = 0
    complete = True

    def key_of(assigned: dict[str, Slot], open_domains: dict[str, list[Slot]]) -> tuple[int, int, int, int]:
        """The best this branch could still achieve (exact once nothing is left open)."""
        counts = [0, 0, 0]
        score = 0
        for request_id, slot in assigned.items():
            counts[ranks[request_id]] += 1
            score += slot.score
        for request_id, slots in open_domains.items():
            counts[ranks[request_id]] += 1
            score += slots[0].score  # domains stay sorted by score
        return counts[0], counts[1], counts[2], -score

    def backtrack(assigned: dict[str, Slot], open_domains: dict[str, list[Slot]]) -> None:
        nonlocal best, best_key, nodes, complete
        nodes += 1
        if key_of(assigned, open_domains) <= best_key:
            return  # this branch cannot beat what we already have
        if not open_domains:
            best, best_key = dict(assigned), key_of(assigned, open_domains)
            return
        # the first arrangement is always finished; the budget only limits improving on it
        if best and monotonic() > deadline:
            complete = False
            return

        # highest priority first, then the request with the fewest options left
        request_id = min(open_domains, key=lambda r: (ranks[r], len(open_domains[r])))
        rest = {r: slots for r, slots in open_domains.items() if r != request_id}

        for slot in open_domains[request_id]:
            # forward checking: drop the slots this choice rules out for everyone else
            pruned = {r: [s for s in slots if not clashes(slot, s)] for r, slots in rest.items()}
            assigned[request_id] = slot
            backtrack(assigned, {r: slots for r, slots in pruned.items() if slots})
            del assigned[request_id]
            if not complete:
                return

        backtrack(assigned, rest)  # finally, try leaving this request unscheduled

    backtrack({}, {r: slots for r, slots in candidate_slots.items() if slots})
    return best, complete, nodes


def arrange_approved_appointments(payload: ArrangeApprovedAppointmentsRequest) -> ArrangeApprovedAppointmentsResponse:
    faculty_busy, student_busy = build_busy_maps(payload.existing_appointments)

    faculty_windows_by_faculty: dict[str, list[FacultyAvailabilityWindow]] = {}
    for window in payload.faculty_availability:
        faculty_windows_by_faculty.setdefault(window.faculty_id, []).append(window)

    student_windows_by_student: dict[str, list[StudentAvailabilityWindow]] = {}
    for window in payload.student_availability:
        student_windows_by_student.setdefault(window.student_id, []).append(window)

    candidate_slots: dict[str, list[Slot]] = {}
    for request in payload.approved_requests:
        faculty_windows = faculty_windows_by_faculty.get(request.faculty_id, [])
        if not faculty_windows:
            candidate_slots[request.request_id] = []
            continue

        candidate_slots[request.request_id] = generate_request_slots(
            request=request,
            faculty_windows=faculty_windows,
            student_windows=student_windows_by_student.get(request.student_id, []),
            faculty_busy=faculty_busy,
            student_busy=student_busy,
            slot_minutes=payload.slot_minutes,
        )

    assigned, search_complete, nodes_explored = search(payload.approved_requests, candidate_slots)

    ordered_requests = sorted(
        payload.approved_requests,
        key=lambda request: (PRIORITY_RANK[request.priority], request.earliest_date.isoformat()),
    )

    proposals = [
        AssignmentProposal(
            request_id=request.request_id,
            faculty_id=request.faculty_id,
            student_id=request.student_id,
            date=assigned[request.request_id].date,
            time_start=assigned[request.request_id].time_start,
            time_end=assigned[request.request_id].time_end,
            priority=request.priority,
            score=assigned[request.request_id].score,
            explanation=assigned[request.request_id].explanation,
        )
        for request in ordered_requests
        if request.request_id in assigned
    ]

    unscheduled = [
        UnscheduledRequest(
            request_id=request.request_id,
            faculty_id=request.faculty_id,
            student_id=request.student_id,
            priority=request.priority,
            reason=(
                "No valid slot was found within the planning window"
                if not candidate_slots[request.request_id]
                else "Every possible slot clashes with another booking of equal or higher priority"
            ),
        )
        for request in ordered_requests
        if request.request_id not in assigned
    ]

    proposals.sort(key=lambda p: (p.date, p.time_start))
    return ArrangeApprovedAppointmentsResponse(
        proposals=proposals,
        unscheduled=unscheduled,
        search_complete=search_complete,
        nodes_explored=nodes_explored,
    )


def reassign_cancelled_appointment(payload: ReassignCancelledAppointmentRequest) -> ReassignCancelledAppointmentResponse:
    cancelled = payload.cancelled_appointment
    faculty_busy, student_busy = build_busy_maps(payload.existing_appointments)

    original_start = datetime.combine(cancelled.cancelled_date, time.fromisoformat(cancelled.cancelled_time_start))
    search_end = cancelled.cancelled_date + timedelta(days=payload.search_horizon_days)

    request = AppointmentRequest(
        request_id=cancelled.appointment_id,
        faculty_id=cancelled.faculty_id,
        student_id=cancelled.student_id,
        earliest_date=cancelled.cancelled_date,
        latest_date=search_end,
        duration_minutes=time_to_minutes(cancelled.cancelled_time_end) - time_to_minutes(cancelled.cancelled_time_start),
        priority=cancelled.priority,
        preferred_dates=[cancelled.cancelled_date],
    )

    candidate_slots = generate_request_slots(
        request=request,
        faculty_windows=[window for window in payload.faculty_availability if window.faculty_id == cancelled.faculty_id],
        student_windows=[window for window in payload.student_availability if window.student_id == cancelled.student_id],
        faculty_busy=faculty_busy,
        student_busy=student_busy,
        slot_minutes=payload.slot_minutes,
    )

    suggestions: list[ReassignmentSuggestion] = []
    for slot in candidate_slots:
        slot_start = datetime.combine(slot.date, time.fromisoformat(slot.time_start))
        if slot_start <= original_start:
            continue
        # Suggestions are only proposals that both sides still have to confirm, so the
        # solver no longer sends "your appointment was rescheduled" notifications here
        # (it used to send one per suggestion, to faculty/student ids instead of user
        # ids, with a placeholder token that the API always rejected). The Node API
        # should notify users once a suggested slot is actually confirmed.
        suggestions.append(
            ReassignmentSuggestion(
                faculty_id=slot.faculty_id,
                student_id=slot.student_id,
                date=slot.date,
                time_start=slot.time_start,
                time_end=slot.time_end,
                priority=cancelled.priority,
                explanation="Next available slot after the cancelled appointment that avoids faculty and student conflicts",
            )
        )

        if len(suggestions) >= payload.max_suggestions:
            break

    return ReassignCancelledAppointmentResponse(suggestions=suggestions)
