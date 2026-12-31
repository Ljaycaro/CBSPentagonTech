# CBS Backend

REST API for a **student–faculty consultation booking platform**. Students browse faculty, see open time slots and book consultations. Faculty accept or reject requests, set priorities and leave feedback. Admins manage users, bookings and feedback from the admin dashboard.

It serves the admin web app (`cbs-admin-web`) and the mobile app, and includes a Python **constraint-satisfaction scheduler** microservice.

**Tech stack:** TypeScript · Node.js · Fastify 5 · Knex · MySQL · bcrypt · Python (FastAPI, Pydantic)

## Features

- **Token-based authentication.** Login issues opaque random tokens that are stored server-side and expire after 24 hours. A user can revoke one session or all of them, and deactivated users are locked out immediately.
- **Role-based access control (RBAC).** There are four roles (`system_admin`, `faculty_admin`, `faculty`, `student`) mapped to fine-grained permissions such as `faculty:appointments:manage`. Every route declares the permission it needs.
- **Department-scoped administration.** A `faculty_admin` only sees students, faculty, bookings and feedback in their own department. This is enforced in the service layer.
- **Booking engine.** Faculty publish weekly availability, which is split into 30-minute slots. Bookings are validated against availability, past times and overlaps for both the faculty and the student. The check-and-insert runs in a transaction with row locks, so two students can't book the same slot at once.
- **Appointment workflow.** Bookings go from pending to accepted or rejected to completed, with priorities (high, medium, low), notes, a calendar view and history. Feedback runs in both directions once an appointment is completed.
- **Constraint scheduler (Python).** It arranges approved requests into conflict-free slots, using backtracking search and handling high priority first. It also suggests replacement slots after a cancellation.
- **Secure password reset.** Reset tokens are single-use, expire after 30 minutes and are stored only as SHA-256 hashes. The response is the same whether or not the account exists, and resetting revokes all sessions.
- **Account provisioning.** Admins create student and faculty accounts. Usernames are generated automatically, a one-time temporary password is issued, and users must change it on first login.
- **In-app notifications.** For example, a faculty member is notified when a student books. The admin web polls for new notifications.

## Architecture

```mermaid
flowchart LR
    Admin[Admin Web<br/>React + Vite] -->|REST + Bearer token| API
    Mobile[Mobile App] -->|REST + Bearer token| API

    subgraph API[CBS Backend · Fastify]
        direction TB
        R[Routes] --> MW["requireAuth → requirePermission(...)"]
        MW --> C[Controllers]
        C --> S[Services<br/>business rules · scoping · validation]
    end

    S -->|Knex| DB[(MySQL)]
    Sched[Constraint Scheduler<br/>Python · FastAPI] -.->|scheduling proposals| API
```

Each feature module (`src/admin/*`, `src/faculty/*`, `src/student/*`, `src/auth`, `src/notification`) follows a **routes → controller → service** layering. Shared helpers live in `src/utils/`:

| Helper | Purpose |
|---|---|
| `http-error.ts` | `HttpError` with a status code, plus `sendError` so controllers return consistent 400, 403 and 404 responses |
| `pagination.ts` | Safe `page`/`limit` parsing and `YYYY-MM` / `YYYY-MM-DD` validation |
| `date.ts` | Local-time "today" and date math, because `toISOString()` gives the UTC date (one day behind before 08:00 in UTC+8) |

## Data model

```mermaid
erDiagram
    tb_user ||--o| tb_student : "is a"
    tb_user ||--o| tb_faculty : "is a"
    tb_user ||--o{ tb_user_group : has
    tb_group ||--o{ tb_user_group : has
    tb_group ||--o{ tb_group_permission : grants
    tb_permission ||--o{ tb_group_permission : grants
    tb_user ||--o{ tb_auth_token : "logs in with"
    tb_user ||--o{ tb_user_attribute : has
    tb_department ||--o{ tb_course : offers
    tb_department ||--o{ tb_faculty : employs
    tb_course ||--o{ tb_student : enrolls
    tb_faculty ||--o{ tb_available_schedule : publishes
    tb_faculty ||--o{ tb_appointment : hosts
    tb_student ||--o{ tb_appointment : books
    tb_appointment ||--o{ tb_feedback : receives
```

## Getting started

**Prerequisites:** Node.js 20+, MySQL 8 (or MariaDB). Python 3.11+ is only needed for the scheduler.

```bash
cd cbs-backend
npm install
cp .env.example .env              # fill in DB credentials

mysql -u root -p -e "CREATE DATABASE cbs_db;"
npm run migrate:latest            # create tables
npm run seed                      # load sample data

npm run dev                       # http://localhost:3000 (hot reload)
```

Check that the API can reach the database: `curl http://localhost:3000/health/db`

**Sample accounts (seed data, for local development only):**

| Role | Username | Password |
|---|---|---|
| System admin | `admin.system` | `Admin123!` |
| Faculty admin | `lory.andrales` | `FacultyAdmin123!` |
| Faculty | `maria.santos` | `Faculty123!` |
| Student | `louis.caro` | `Student123!` |

**Production:** run `npm run build && npm start`. If `cbs-admin-web/dist` exists, the server also hosts the built admin web app, with client-side routes falling back to `index.html`.

### Environment variables

See [`.env.example`](./.env.example).

| Variable | Description | Default |
|---|---|---|
| `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD` | MySQL connection | `127.0.0.1` / `3306` / — |
| `PORT` | HTTP port | `3000` |
| `CORS_ORIGIN` | Allowed browser origins, comma-separated | `*` |
| `NODE_ENV` | `development` includes the reset token in the forgot-password response, for local testing only | — |
| `PASSWORD_RESET_URL_TEMPLATE` | Reset link; `{token}` is substituted | — |
| `PASSWORD_RESET_EMAIL_WEBHOOK_URL` / `PASSWORD_RESET_SMS_WEBHOOK_URL` | Webhooks that deliver reset messages | — |

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` / `npm start` | Compile to `dist/` / run the compiled server |
| `npm run migrate:latest` / `migrate:rollback` / `migrate:status` | Manage schema migrations |
| `npm run seed` | Load sample data |
| `npm run rebuild-db` | Drop, recreate, migrate and seed the database |

## Project structure

```
cbs-backend/
├── migrations/               # Knex schema migrations
├── seeds/                    # RBAC, departments, users, schedules, appointments, feedback
├── scripts/reset-db.ts       # drop & recreate the database
├── python-microservice/
│   └── constraint_scheduler/ # FastAPI scheduling service
└── src/
    ├── server.ts             # Fastify bootstrap, CORS, routes, static admin web
    ├── db.ts                 # Knex instance
    ├── auth/                 # login, RBAC middleware, provisioning, password reset
    ├── admin/                # dashboard, bookings, feedback, students, faculty
    ├── faculty/              # faculty profile, appointments, feedback
    ├── student/              # faculty discovery, booking, appointments, feedback, profile
    ├── notification/         # in-app notifications
    └── utils/                # http-error, pagination, date helpers
```

---

# API Reference

Frontend-oriented API reference for the React and mobile teams.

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

- `page` (default `1`)
- `limit` (default `20`, max `100` unless noted)
- `search`
- `month` as `YYYY-MM`
- `date` as `YYYY-MM-DD`

Invalid `month`/`date` values return `400`. Dates in responses are plain `YYYY-MM-DD` strings.

Status codes: `400` invalid input, `401` missing/expired token or deactivated user, `403` missing permission or outside your department, `404` not found.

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

#### GET `/admin/departments`

Departments the caller can add faculty to (a `faculty_admin` only gets their own). Requires `admin:users:provision`. Returns `{ data: [{ department_id, name, abbreviation }] }`.

#### POST `/admin/schedule/preview`

Proposes slots for pending requests using the [constraint scheduler](./python-microservice/constraint_scheduler/README.md), which must be running (`SCHEDULER_URL`, default `http://127.0.0.1:8000`). Requires `admin:bookings:view`. Nothing is saved.

Body (all optional): `start_date` (after today), `end_date` (at most 42 days), `mode` (`requested` or `earliest`). Returns `{ start_date, end_date, mode, search_complete, proposals, unscheduled }`.

#### GET `/admin/dashboard/analytics`

Pre-aggregated data for the Analytics page. Requires `admin:dashboard:view`. Optional `start_date` and `end_date` (`YYYY-MM-DD`). Returns `{ total_faculty, days: [{ date, high, medium, low }], recent_bookings }`, with `recent_bookings` limited to the latest 50.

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

`limit` defaults to `64` (max `64`).

```bash
curl -i "$BASE_URL/admin/bookings?page=1&limit=20&search=&status=pending&priority=high&sort=latest&date=2026-03-04&month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

#### GET `/admin/booking-priority`

Booking counts per day, split by priority (used by the calendar cells).

Query:

- `start_date` (required, `YYYY-MM-DD`)
- `number_of_days` (default `7`, max `42`)

```bash
curl -i "$BASE_URL/admin/booking-priority?start_date=2026-03-01&number_of_days=42" \
  -H "Authorization: Bearer $TOKEN"
```

Response: `{ "start_day", "end_day", "days": [{ "date", "high", "medium", "low", "total" }] }`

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

Allowed `status` values here and in the `GET /admin/bookings` filter: `pending`, `accepted`, `confirmed`, `rejected`, `cancelled`, `rescheduled`, `completed`, `finished`, `in_progress`.

Changing a `rejected` or `cancelled` booking to any other status returns `409` if the faculty or student already has another booking that overlaps its time.

### Admin Feedback

#### GET `/admin/feedbacks`

Query:

- `page`
- `limit` (default `64`, max `64`)
- `search`
- `date` (`YYYY-MM-DD`, filters by the date the feedback was given)
- `start_date`, `end_date` (`YYYY-MM-DD`, inclusive range on the date the feedback was given)

```bash
curl -i "$BASE_URL/admin/feedbacks?date=2026-03-04&search=&page=1&limit=12" \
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

Lists **active** faculty (removed faculty are hidden). Returns `{ page, limit, total, data }`.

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

## Notifications

All notification routes are under `/api`, require a token, and act only on **the logged-in user's own** notifications.

> Notifications are kept in memory, so they are cleared when the server restarts.

| Method | Path | Description |
|---|---|---|
| GET | `/api/notifications` | Your notifications, newest first |
| GET | `/api/notifications/unread` | Only your unread notifications |
| POST | `/api/notifications` | Send a notification to `affected_user` (the sender is always you) |
| PATCH | `/api/notifications/:notification_id/read` | Mark one of your notifications as read |
| DELETE | `/api/notifications` | Clear all of your notifications |

```bash
# Send
curl -X POST "$BASE_URL/api/notifications" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"affected_user":"USER_ID","message":"Test notification","notification_type":"booking"}'

# Poll
curl "$BASE_URL/api/notifications" -H "Authorization: Bearer $TOKEN"

# Mark as read / clear
curl -X PATCH "$BASE_URL/api/notifications/NOTIFICATION_ID/read" -H "Authorization: Bearer $TOKEN"
curl -X DELETE "$BASE_URL/api/notifications" -H "Authorization: Bearer $TOKEN"
```

`notification_type` is one of `booking`, `feedback`, `system`.

## Constraint Scheduler (Python microservice)

A FastAPI service that solves scheduling as a **constraint-satisfaction problem**:

- **`POST /schedule/arrange-approved-appointments`**: assigns approved requests to conflict-free slots inside faculty (and optionally student) availability. High-priority requests are placed first, and the search backtracks when a choice blocks later requests.
- **`POST /schedule/reassign-cancelled-appointment`**: suggests the next available replacement slots after a cancellation.

Suggestions are proposals. Faculty and student must confirm them before anything changes.

```bash
cd python-microservice
python -m venv .venv && source .venv/bin/activate
pip install -r constraint_scheduler/requirements.txt
uvicorn constraint_scheduler.app:app --reload --port 8000
```

Example:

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
    { "faculty_id": "faculty1", "day_of_week": 1, "start_time": "09:00:00", "end_time": "17:00:00" }
  ],
  "student_availability": [],
  "slot_minutes": 30,
  "search_horizon_days": 3,
  "max_suggestions": 2
}'
```

Response:

```json
{
  "suggestions": [
    {
      "faculty_id": "faculty1",
      "student_id": "student1",
      "date": "2026-04-21",
      "time_start": "11:00:00",
      "time_end": "12:00:00",
      "priority": "high",
      "explanation": "Next available slot after the cancelled appointment that avoids faculty and student conflicts"
    }
  ]
}
```

`day_of_week` uses Python's convention: `0` = Monday … `6` = Sunday.
