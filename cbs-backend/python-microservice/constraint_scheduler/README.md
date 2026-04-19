# Constraint Scheduler Microservice


- `POST /schedule/arrange-approved-appointments`
- `POST /schedule/reassign-cancelled-appointment`



- arranges already approved appointment requests using constraint satisfaction
- respects faculty availability, optional student availability, and existing appointments
- prioritizes `high` before `medium` before `low`
- proposes the next available reassignment after a cancellation
- marks every proposed slot as requiring both teacher and student confirmation

Run locally:

```bash
pip install -r requirements.txt
uvicorn constraint_scheduler.app:app --reload
```

Example arrange payload:

```json
{
  "planning_start_date": "2026-04-20",
  "planning_end_date": "2026-04-30",
  "slot_minutes": 30,
  "approved_requests": [
    {
      "request_id": "req-1",
      "faculty_id": "fac-1",
      "student_id": "stu-1",
      "earliest_date": "2026-04-20",
      "latest_date": "2026-04-30",
      "duration_minutes": 30,
      "priority": "high",
      "preferred_dates": ["2026-04-22"]
    }
  ],
  "faculty_availability": [
    {
      "faculty_id": "fac-1",
      "day_of_week": 2,
      "start_time": "09:00:00",
      "end_time": "12:00:00"
    }
  ],
  "student_availability": [
    {
      "student_id": "stu-1",
      "day_of_week": 2,
      "start_time": "09:00:00",
      "end_time": "11:00:00"
    }
  ],
  "existing_appointments": []
}
```

Example reassignment payload:

```json
{
  "cancelled_appointment": {
    "appointment_id": "appt-1",
    "faculty_id": "fac-1",
    "student_id": "stu-1",
    "cancelled_date": "2026-04-22",
    "cancelled_time_start": "09:00:00",
    "cancelled_time_end": "09:30:00",
    "priority": "medium"
  },
  "faculty_availability": [
    {
      "faculty_id": "fac-1",
      "day_of_week": 2,
      "start_time": "09:00:00",
      "end_time": "12:00:00"
    }
  ],
  "student_availability": [],
  "existing_appointments": [],
  "search_horizon_days": 30,
  "slot_minutes": 30,
  "max_suggestions": 3
}
```
