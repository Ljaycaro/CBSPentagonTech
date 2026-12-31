"""Run from python-microservice/:  python -m unittest -v constraint_scheduler.test_solver"""
import unittest
from datetime import date

from .models import ArrangeApprovedAppointmentsRequest
from .solver import arrange_approved_appointments

MONDAY = date(2027, 1, 4)


def request(request_id, faculty="f1", student=None, priority="medium", **extra):
    return {
        "request_id": request_id,
        "faculty_id": faculty,
        "student_id": student or f"student-{request_id}",
        "earliest_date": MONDAY,
        "latest_date": MONDAY,
        "priority": priority,
        **extra,
    }


def solve(requests, start="09:00:00", end="10:00:00", faculty=("f1",), **extra):
    return arrange_approved_appointments(ArrangeApprovedAppointmentsRequest(
        planning_start_date=MONDAY,
        planning_end_date=MONDAY,
        approved_requests=requests,
        faculty_availability=[
            {"faculty_id": f, "day_of_week": 0, "start_time": start, "end_time": end} for f in faculty
        ],
        **extra,
    ))


def times(result):
    return {p.request_id: p.time_start for p in result.proposals}


class SolverTests(unittest.TestCase):
    def test_backtracks_so_that_everyone_fits(self):
        # "high" would take 09:00 first, but that is the only time "low" can attend.
        result = solve(
            [request("high", priority="high"), request("low", priority="low")],
            student_availability=[
                {"student_id": "student-low", "day_of_week": 0, "start_time": "09:00:00", "end_time": "09:30:00"}
            ],
        )
        self.assertEqual(times(result), {"high": "09:30:00", "low": "09:00:00"})
        self.assertEqual(result.unscheduled, [])

    def test_high_priority_wins_the_last_slot(self):
        result = solve([request("low", priority="low"), request("high", priority="high")], end="09:30:00")
        self.assertEqual(list(times(result)), ["high"])
        self.assertEqual([u.request_id for u in result.unscheduled], ["low"])
        self.assertTrue(result.search_complete)

    def test_one_student_is_never_double_booked_across_faculty(self):
        result = solve(
            [request("a", faculty="f1", student="s"), request("b", faculty="f2", student="s")],
            faculty=("f1", "f2"),
        )
        self.assertEqual(sorted(times(result).values()), ["09:00:00", "09:30:00"])

    def test_existing_appointments_are_respected(self):
        result = solve([request("a")], existing_appointments=[{
            "appointment_id": "x", "faculty_id": "f1", "student_id": "other", "date": MONDAY,
            "time_start": "09:00:00", "time_end": "09:30:00", "status": "accepted",
        }])
        self.assertEqual(times(result), {"a": "09:30:00"})

    def test_requested_time_is_kept_when_free(self):
        result = solve([request("a", preferred_dates=[MONDAY], preferred_time="09:30:00")])
        self.assertEqual(times(result), {"a": "09:30:00"})

    def test_oversubscribed_day_fills_every_slot(self):
        result = solve([request(str(i)) for i in range(12)], end="12:00:00")
        self.assertEqual(len(result.proposals), 6)
        self.assertEqual(len(set(times(result).values())), 6)
        self.assertEqual(len(result.unscheduled), 6)


if __name__ == "__main__":
    unittest.main()
