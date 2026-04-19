from __future__ import annotations

from dataclasses import dataclass
import requests
from datetime import date, datetime, time, timedelta
from typing import Iterable


#This is the api call

NODE_NOTIFICATION_URL = "http://localhost:3000/api/notifications"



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

                score = (
                    PRIORITY_RANK[request.priority] * 1000
                    + (target_date - request.earliest_date).days * 10
                    + cursor
                )
                if target_date in request.preferred_dates:
                    score -= 100

                explanation = (
                    "Matched the earliest conflict-free slot within faculty availability"
                    if target_date not in request.preferred_dates
                    else "Matched a preferred date within faculty availability"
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

    ordered_requests = sorted(
        payload.approved_requests,
        key=lambda request: (
            PRIORITY_RANK[request.priority],
            len(candidate_slots[request.request_id]),
            request.earliest_date.isoformat(),
        ),
    )

    assigned: dict[str, Slot] = {}

    def backtrack(index: int) -> bool:
        if index >= len(ordered_requests):
            return True

        request = ordered_requests[index]
        slots = candidate_slots[request.request_id]
        if not slots:
            return backtrack(index + 1)

        for slot in slots:
            faculty_key = (slot.faculty_id, slot.date)
            student_key = (slot.student_id, slot.date)

            if is_conflicting(faculty_busy.get(faculty_key, []), slot.time_start, slot.time_end):
                continue
            if is_conflicting(student_busy.get(student_key, []), slot.time_start, slot.time_end):
                continue

            faculty_busy.setdefault(faculty_key, []).append((slot.time_start, slot.time_end))
            student_busy.setdefault(student_key, []).append((slot.time_start, slot.time_end))
            assigned[request.request_id] = slot

            if backtrack(index + 1):
                return True

            faculty_busy[faculty_key].remove((slot.time_start, slot.time_end))
            student_busy[student_key].remove((slot.time_start, slot.time_end))
            assigned.pop(request.request_id, None)

        return backtrack(index + 1)

    backtrack(0)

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
                else "All candidate slots conflicted with higher-priority assignments"
            ),
        )
        for request in ordered_requests
        if request.request_id not in assigned
    ]

    return ArrangeApprovedAppointmentsResponse(proposals=proposals, unscheduled=unscheduled)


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
        send_notification(
            affected_user=cancelled.faculty_id,
            actor_id="system",
            message=f"Your appointment was rescheduled to {slot.date} {slot.time_start}-{slot.time_end}",
            notif_type="booking"
        )

        send_notification(
            affected_user=cancelled.student_id,
            actor_id="system",
            message=f"Your appointment was rescheduled to {slot.date} {slot.time_start}-{slot.time_end}",
            notif_type="booking"
        )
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

def send_notification(affected_user: str, actor_id: str, message: str, notif_type: str = "booking"):
    try:
        requests.post(
            NODE_NOTIFICATION_URL,
            json={
                "affected_user": affected_user,
                "actor_id": actor_id,
                "message": message,
                "notification_type": notif_type
            },
            headers={
                "Authorization": "Bearer your_token_here"
            },
            timeout=3
        )
    except Exception as e:
        print("Notification failed:", e)