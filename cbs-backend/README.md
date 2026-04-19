# CBS Backend API Reference

Frontend-oriented API reference for the React team.

## Setup

Run migrations and seeds:

```bash
npm run migrate:latest
npm run seed
```

## Base URL

```bash
export BASE_URL="http://localhost:3000"
export TOKEN="PASTE_TOKEN_HERE"
```

## Common Rules

Protected routes require:

```http
Authorization: Bearer <token>
```

Common query params:

- `page`
- `limit`
- `search`
- `month` as `YYYY-MM`
- `date` as `YYYY-MM-DD`

Typical error response:

```json
{
  "error": "Error message here"
}
```

## Health

### GET `/health/db`

Checks database connectivity.

```bash
curl -i "$BASE_URL/health/db"
```

## Shared Auth Routes

These routes are shared by admin, faculty, and student apps.

### POST `/auth/login`

Login using username or email.

Body:

```json
{
  "identifier": "admin@example.com",
  "password": "your_password"
}
```

```bash
curl -i -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@example.com","password":"your_password"}'
```

### GET `/auth/get-user-type`
Get logged-in user type (system_admin, faculty_admin, faculty, student);

Requires user to be authenticated

Response:
```json
{
    "user": {
        "user_id": "3d15cdb9-2598-40fd-a28d-18a7b3aec2d0",
        "school_id": "202300001",
        "username": "admin.system",
        "email": "admin@nddu.edu.ph",
        "must_change_password": 0
    },
    "role": "system_admin"
}
```


### POST `/auth/forgot-password`

Body:

```json
{
  "identifier": "admin@example.com"
}
```

```bash
curl -i -X POST "$BASE_URL/auth/forgot-password" \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@example.com"}'
```

### POST `/auth/reset-password`

Body:

```json
{
  "token": "PASTE_RESET_TOKEN",
  "new_password": "newStrongPass123"
}
```

```bash
curl -i -X POST "$BASE_URL/auth/reset-password" \
  -H "Content-Type: application/json" \
  -d '{"token":"PASTE_RESET_TOKEN","new_password":"newStrongPass123"}'
```

### POST `/auth/change-password`

Body:

```json
{
  "old_password": "old_pass",
  "new_password": "new_pass"
}
```

```bash
curl -i -X POST "$BASE_URL/auth/change-password" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"old_password":"old_pass","new_password":"new_pass"}'
```

### POST `/auth/get-user-info`

Returns the logged-in user based on the token.

```bash
curl -i -X POST "$BASE_URL/auth/get-user-info" \
  -H "Authorization: Bearer $TOKEN"
```

### POST `/auth/logout`

Logs out the current session.

```bash
curl -i -X POST "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer $TOKEN"
```

### POST `/auth/logout-all`

Logs out all sessions of the current user.

```bash
curl -i -X POST "$BASE_URL/auth/logout-all" \
  -H "Authorization: Bearer $TOKEN"
```

## Admin Routes

Base prefix:

```txt
/admin
```

### Admin Dashboard

#### GET `/admin/dashboard`

Query:

- `month`

```bash
curl -i "$BASE_URL/admin/dashboard?month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

### Admin Bookings

#### GET `/admin/bookings`

Query:

- `page`
- `limit`
- `search`
- `status`
- `priority`
- `sort`
- `date`
- `month`

```bash
curl -i "$BASE_URL/admin/bookings?page=1&limit=20&search=&status=pending&priority=high&sort=latest&date=2026-03-04&month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

#### PATCH `/admin/bookings/:appointment_id/status`

Body:

```json
{
  "status": "confirmed",
  "notes": "Approved by admin"
}
```

```bash
curl -i -X PATCH "$BASE_URL/admin/bookings/APPOINTMENT_ID_HERE/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmed","notes":"Approved by admin"}'
```

### Admin Feedback

#### GET `/admin/feedbacks`

Query:

- `page`
- `limit`
- `search`
- `range`

```bash
curl -i "$BASE_URL/admin/feedbacks?range=week&search=&page=1&limit=12" \
  -H "Authorization: Bearer $TOKEN"
```

#### PATCH `/admin/feedbacks/:feedback_id/visibility`

Body:

```json
{
  "is_visible": true
}
```

```bash
curl -i -X PATCH "$BASE_URL/admin/feedbacks/FEEDBACK_ID_HERE/visibility" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"is_visible":true}'
```

### Admin Students

#### GET `/admin/students`

Query:

- `page`
- `limit`
- `search`
- `sort`

```bash
curl -i "$BASE_URL/admin/students?page=1&limit=20&search=&sort=latest" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/admin/students/:student_id/overview`

Query:

- `month`

```bash
curl -i "$BASE_URL/admin/students/STUDENT_ID_HERE/overview?month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

### Admin Faculty

#### GET `/admin/faculty`

Query:

- `page`
- `limit`
- `search`

```bash
curl -i "$BASE_URL/admin/faculty?page=1&limit=20&search=" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/admin/faculty/:faculty_id/overview`

Query:

- `month`

```bash
curl -i "$BASE_URL/admin/faculty/FACULTY_ID_HERE/overview?month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

#### DELETE `/admin/faculty/:faculty_id`

Body:

```json
{
  "confirm": true
}
```

```bash
curl -i -X DELETE "$BASE_URL/admin/faculty/FACULTY_ID_HERE" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"confirm":true}'
```

### Admin Provisioning Routes

These are under `/auth` but are used by the admin app.

#### POST `/auth/register/student`

Body:

```json
{
  "school_id": "202600001",
  "first_name": "Juan",
  "last_name": "Dela Cruz",
  "email": "juan.dela.cruz@example.com",
  "course_id": "COURSE_ID_HERE",
  "year_level": 2
}
```

```bash
curl -i -X POST "$BASE_URL/auth/register/student" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "school_id":"202600001",
    "first_name":"Juan",
    "last_name":"Dela Cruz",
    "email":"juan.dela.cruz@example.com",
    "course_id":"COURSE_ID_HERE",
    "year_level":2
  }'
```

#### POST `/auth/register/faculty`

Body:

```json
{
  "school_id": "202600002",
  "first_name": "Maria",
  "last_name": "Santos",
  "email": "maria.santos@example.com",
  "department_id": "DEPT_ID_HERE"
}
```

```bash
curl -i -X POST "$BASE_URL/auth/register/faculty" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "school_id":"202600002",
    "first_name":"Maria",
    "last_name":"Santos",
    "email":"maria.santos@example.com",
    "department_id":"DEPT_ID_HERE"
  }'
```

## Faculty Routes

Base prefix:

```txt
/faculty
```

### Faculty Profile

#### GET `/faculty/profile`

Returns the logged-in faculty profile, attributes, and counters.

```bash
curl -i "$BASE_URL/faculty/profile" \
  -H "Authorization: Bearer $TOKEN"
```

### Faculty Appointments

#### GET `/faculty/appointments/pending`

Query:

- `page`
- `limit`
- `search`

```bash
curl -i "$BASE_URL/faculty/appointments/pending?page=1&limit=20&search=" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/faculty/appointments/upcoming`

Query:

- `page`
- `limit`
- `search`

```bash
curl -i "$BASE_URL/faculty/appointments/upcoming?page=1&limit=20&search=" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/faculty/appointments/history`

Query:

- `page`
- `limit`
- `search`
- `status`
- `date`

Notes:

- This is the appointment history of the logged-in teacher only.
- Includes `has_feedback`, `feedback_id`, `feedback_detail_url`, and `can_leave_feedback`.

```bash
curl -i "$BASE_URL/faculty/appointments/history?page=1&limit=20&search=" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/faculty/appointments/calendar`

Query:

- `month`
- `date`
- `status`

```bash
curl -i "$BASE_URL/faculty/appointments/calendar?month=2026-04&date=2026-04-17" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/faculty/appointments/:appointment_id`

Returns one appointment detail record.

```bash
curl -i "$BASE_URL/faculty/appointments/APPOINTMENT_ID_HERE" \
  -H "Authorization: Bearer $TOKEN"
```

#### PATCH `/faculty/appointments/:appointment_id/status`

Accept example:

```bash
curl -i -X PATCH "$BASE_URL/faculty/appointments/APPOINTMENT_ID_HERE/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"accept","notes":"See you at the scheduled time."}'
```

Reject example:

```bash
curl -i -X PATCH "$BASE_URL/faculty/appointments/APPOINTMENT_ID_HERE/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"reject","notes":"Please reschedule for another available slot."}'
```

#### PATCH `/faculty/appointments/:appointment_id/priority`

Body:

```json
{
  "priority": "high"
}
```

Allowed values:

- `low`
- `medium`
- `high`

Default stored priority:

- `medium`

```bash
curl -i -X PATCH "$BASE_URL/faculty/appointments/APPOINTMENT_ID_HERE/priority" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

### Faculty Feedback

#### POST `/faculty/appointments/:appointment_id/feedbacks`

Body:

```json
{
  "feedback_text": "I hope you now fully grasp the topic. We will have a follow up next meeting.",
  "confirm": true
}
```

Notes:

- Requires `confirm: true`
- Only allowed for the assigned faculty
- Only allowed for completed or finished appointments
- Only one faculty-to-student feedback per appointment

```bash
curl -i -X POST "$BASE_URL/faculty/appointments/APPOINTMENT_ID_HERE/feedbacks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"feedback_text":"I hope you now fully grasp the topic. We will have a follow up next meeting.","confirm":true}'
```

#### GET `/faculty/feedbacks`

Query:

- `direction=all|sent|received`
- `page`
- `limit`
- `search`
- `date`
- `time`
- `department_id`

Notes:

- `department_id` can only be used when the actor also has the `system_admin` role.

```bash
curl -i "$BASE_URL/faculty/feedbacks?direction=all&page=1&limit=20&date=2026-04-17&time=10:30&search=Louis" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/faculty/feedbacks/received`

Query:

- `page`
- `limit`
- `search`
- `date`
- `time`
- `department_id`

```bash
curl -i "$BASE_URL/faculty/feedbacks/received?page=1&limit=20&search=Louis" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/faculty/feedbacks/:feedback_id`

Returns one feedback detail record.

```bash
curl -i "$BASE_URL/faculty/feedbacks/FEEDBACK_ID_HERE" \
  -H "Authorization: Bearer $TOKEN"
```

System admin department filter example:

```bash
curl -i "$BASE_URL/faculty/feedbacks?direction=all&department_id=DEPARTMENT_ID_HERE" \
  -H "Authorization: Bearer $TOKEN"
```

## Student Routes

Base prefix:

```txt
/student
```

### Student Faculty Discovery

#### GET `/student/faculties`

Query:

- `page`
- `limit`
- `search`
- `department_id`
- `department`
- `department_abbreviation`

Notes:

- Returns faculty cards plus `filters.departments` for department chips.

```bash
curl -i "$BASE_URL/student/faculties?page=1&limit=20&search=&department=CEAT" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/student/faculties/:faculty_id`

Returns one faculty detail record with stats and attributes.

```bash
curl -i "$BASE_URL/student/faculties/FACULTY_ID_HERE" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/student/faculties/:faculty_id/availability`

Query:

- `month`
- `date`

Notes:

- Returns available dates and slot choices for booking.
- Slots are generated from the faculty weekly available schedule.

```bash
curl -i "$BASE_URL/student/faculties/FACULTY_ID_HERE/availability?month=2026-04&date=2026-04-21" \
  -H "Authorization: Bearer $TOKEN"
```

### Student Appointments

#### GET `/student/appointments/upcoming`

Query:

- `page`
- `limit`
- `search`

Notes:

- Includes upcoming pending and accepted-style appointments for the logged-in student.

```bash
curl -i "$BASE_URL/student/appointments/upcoming?page=1&limit=20&search=" \
  -H "Authorization: Bearer $TOKEN"
```

#### POST `/student/appointments`

Body:

```json
{
  "faculty_id": "FACULTY_ID_HERE",
  "date": "2026-04-21",
  "time_start": "09:00:00",
  "time_end": "09:30:00",
  "topic": "Consultation",
  "reason": "I need help understanding the last lesson."
}
```

Notes:

- Creates a `pending` appointment.
- The faculty later confirms it from the faculty app.
- The chosen slot must match the faculty available schedule.
- Overlapping student or faculty appointments are rejected.

```bash
curl -i -X POST "$BASE_URL/student/appointments" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "faculty_id":"FACULTY_ID_HERE",
    "date":"2026-04-21",
    "time_start":"09:00:00",
    "time_end":"09:30:00",
    "topic":"Consultation",
    "reason":"I need help understanding the last lesson."
  }'
```

## Notification and Python Microservice

Start both Servers

for python

```bash
uvicorn app.main:app --reload --port 8000
```

Create Notification

```bash
curl -X POST http://localhost:3000/notifications \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_TOKEN" \
-d '{
  "affected_user": "student1",
  "actor_id": "system",
  "message": "Test notification",
  "notification_type": "booking"
}'
```

Get Notification
```bash
curl -X GET http://localhost:3000/notifications \
-H "Authorization: Bearer YOUR_TOKEN"
```

constraint solver
slot generation
notification calls to Node

```bash
curl -X POST http://localhost:8000/schedule/reassign-cancelled-appointment \
-H "Content-Type: application/json" \
-d '{
  "cancelled_appointment": {
    "appointment_id": "appt1",
    "faculty_id": "faculty1",
    "student_id": "student1",
    "cancelled_date": "2026-04-21",
    "cancelled_time_start": "10:00:00",
    "cancelled_time_end": "11:00:00",
    "priority": "high"
  },
  "existing_appointments": [],
  "faculty_availability": [
    {
      "faculty_id": "faculty1",
      "day_of_week": 2,
      "start_time": "09:00:00",
      "end_time": "17:00:00",
      "date": null
    }
  ],
  "student_availability": [
    {
      "student_id": "student1",
      "day_of_week": 2,
      "start_time": "09:00:00",
      "end_time": "17:00:00",
      "date": null
    }
  ],
  "slot_minutes": 30,
  "search_horizon_days": 3,
  "max_suggestions": 2
}'
```

Example Python response

```bash
{
  "suggestions": [
    {
      "faculty_id": "faculty1",
      "student_id": "student1",
      "date": "2026-04-21",
      "time_start": "11:00:00",
      "time_end": "12:00:00",
      "priority": "high",
      "explanation": "Next available slot..."
    }
  ]
}
```

Mark as Read
```bash
curl -X PATCH http://localhost:3000/notifications/<notification_id>/read \
-H "Authorization: Bearer $TOKEN"
```

Clear Notification

```bash
curl -X DELETE http://localhost:3000/notifications \
-H "Authorization: Bearer $TOKEN"
```

Test Polling


```bash

watch -n 2 curl -X GET http://localhost:3000/notifications \
-H "Authorization: Bearer YOUR_TOKEN"
```