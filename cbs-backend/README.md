# CBS Backend API Reference

<<<<<<< HEAD
Frontend-oriented API reference for the React team.
=======
Frontend-oriented reference for connecting the React app to this backend.
>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa

## Setup

Run migrations and seeds:

```bash
npm run migrate:latest
npm run seed
```

<<<<<<< HEAD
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
=======
Local API base URL:

```txt
http://localhost:3000
```

## Conventions
>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa

### Auth header

Use this header for protected routes:

```http
Authorization: Bearer <token>
```

<<<<<<< HEAD
## Shared Auth Routes

These routes are shared by admin, faculty, and later student apps.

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

### POST `/auth/forgot-password`
=======
### Common response pattern

Successful responses usually return JSON objects.

Error responses usually return:

```json
{
  "error": "Error message here"
}
```

### Common query params

- `page`: pagination page number
- `limit`: pagination page size
- `search`: free-text search
- `month`: `YYYY-MM`
- `date`: `YYYY-MM-DD`

## Health

### GET `/health/db`

Checks database connectivity.

## Shared Auth Routes

These routes are shared across the app and can be used by admin, faculty, and later student screens.

### POST `/auth/login`

Login using username or email.
>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa

Body:

```json
{
<<<<<<< HEAD
  "identifier": "admin@example.com"
}
```

```bash
curl -i -X POST "$BASE_URL/auth/forgot-password" \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@example.com"}'
=======
  "identifier": "admin@example.com",
  "password": "your_password"
}
```

### POST `/auth/forgot-password`

Public forgot-password request.

Body:

```json
{
  "identifier": "admin@example.com"
}
>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa
```

### POST `/auth/reset-password`

<<<<<<< HEAD
=======
Public reset-password request.

>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa
Body:

```json
{
  "token": "PASTE_RESET_TOKEN",
  "new_password": "newStrongPass123"
}
<<<<<<< HEAD
```

```bash
curl -i -X POST "$BASE_URL/auth/reset-password" \
  -H "Content-Type: application/json" \
  -d '{"token":"PASTE_RESET_TOKEN","new_password":"newStrongPass123"}'
=======
>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa
```

### POST `/auth/change-password`

<<<<<<< HEAD
=======
Protected route for the currently logged-in user.

>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa
Body:

```json
{
  "old_password": "old_pass",
  "new_password": "new_pass"
}
<<<<<<< HEAD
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
=======
```

### POST `/auth/get-user-info`

Protected route that returns the currently logged-in user from the token.

### POST `/auth/logout`

Protected route that logs out the current session.

### POST `/auth/logout-all`

Protected route that logs out all sessions for the current user.

## Admin Routes

Base prefix:

```txt
/admin
```

Use these for the admin-side React app.

### Dashboard

#### GET `/admin/dashboard`
>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa

Query:

- `month`
<<<<<<< HEAD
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

=======

Purpose:

- Dashboard cards and summary widgets

### Bookings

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

Purpose:

- Booking table/list for admin

#### PATCH `/admin/bookings/:appointment_id/status`

Body:

```json
{
  "status": "confirmed",
  "notes": "Approved by admin"
}
```

Purpose:

- Update booking status from the admin side

### Feedback

#### GET `/admin/feedbacks`

Query:

- `page`
- `limit`
- `search`
- `range`

Purpose:

- Admin feedback list

#### PATCH `/admin/feedbacks/:feedback_id/visibility`

Body:

```json
{
  "is_visible": true
}
```

Purpose:

- Toggle feedback visibility if supported in the DB

### Students

#### GET `/admin/students`

Query:

- `page`
- `limit`
- `search`
- `sort`

Purpose:

- Admin student list

#### GET `/admin/students/:student_id/overview`

Query:

- `month`

Purpose:

- Student overview page for admin

### Faculty

#### GET `/admin/faculty`

Query:

- `page`
- `limit`
- `search`

Purpose:

- Admin faculty list

#### GET `/admin/faculty/:faculty_id/overview`

Query:

- `month`

Purpose:

- Faculty overview page for admin

#### DELETE `/admin/faculty/:faculty_id`

Body:

```json
{
  "confirm": true
}
```

Purpose:

- Remove/deactivate faculty

### Admin Provisioning Through Auth Routes

These routes are still under `/auth`, but they are admin-used actions:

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

## Faculty Routes

Base prefix:

```txt
/faculty
```

Use these for the faculty-side React app.

### Profile

#### GET `/faculty/profile`

Purpose:

- Faculty profile card
- faculty details
- faculty attributes
- dashboard counters for faculty screens

### Appointments

#### GET `/faculty/appointments/pending`

Query:

- `page`
- `limit`
- `search`

Purpose:

- Pending appointment cards/list

#### GET `/faculty/appointments/upcoming`

Query:

- `page`
- `limit`
- `search`

Purpose:

- Upcoming appointment list

#### GET `/faculty/appointments/history`

Query:

- `page`
- `limit`
- `search`
- `status`
- `date`

Purpose:

- Appointment history of the logged-in faculty
- Includes `has_feedback`, `feedback_id`, `feedback_detail_url`, and `can_leave_feedback`

#### GET `/faculty/appointments/calendar`

Query:

- `month`
- `date`
- `status`

Purpose:

- Calendar view data for faculty appointments
- Returns month markers plus appointments for the selected date

#### GET `/faculty/appointments/:appointment_id`

Purpose:

- One appointment detail record

#### PATCH `/faculty/appointments/:appointment_id/status`

>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa
Body:

```json
{
<<<<<<< HEAD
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
=======
  "action": "accept",
  "notes": "See you at the scheduled time."
}
```

or

```json
{
  "action": "reject",
  "notes": "Please reschedule for another available slot."
}
```

Purpose:

- Accept or reject a pending appointment

#### PATCH `/faculty/appointments/:appointment_id/priority`
>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa

Body:

```json
{
<<<<<<< HEAD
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

Base prefix planned for later:

```txt
/student
```

Current status:

- No dedicated student route module is registered yet.
- Student logic currently appears mostly in shared auth/provisioning and admin management routes.

Recommended future sections:

- Student profile
- Student appointments
- Student booking
- Student feedback
- Student dashboard

## Frontend Notes

Suggested API client split:

- `authApi.ts`
- `adminApi.ts`
- `facultyApi.ts`
- `studentApi.ts`

Suggested app usage:

- Admin screens use `/admin/*` plus shared `/auth/*`
- Faculty screens use `/faculty/*` plus shared `/auth/*`
- Student screens should later use `/student/*` plus shared `/auth/*`
=======
  "priority": "high"
}
```

Allowed values:

- `low`
- `medium`
- `high`

Default stored priority:

- `medium`

Purpose:

- Faculty sets appointment priority

### Feedback

#### POST `/faculty/appointments/:appointment_id/feedbacks`

Body:

```json
{
  "feedback_text": "I hope you now fully grasp the topic. We will have a follow up next meeting.",
  "confirm": true
}
```

Purpose:

- Faculty leaves feedback for a completed appointment

Notes:

- Requires `confirm: true`
- Only allowed for the faculty assigned to that appointment
- Only allowed for completed/finished appointments
- Only one faculty-to-student feedback per appointment

#### GET `/faculty/feedbacks`

Query:

- `direction=all|sent|received`
- `page`
- `limit`
- `search`
- `date`
- `time`
- `department_id`

Purpose:

- Faculty feedback list

Notes:

- `department_id` is only available when the actor also has the `system_admin` role

#### GET `/faculty/feedbacks/received`

Query:

- `page`
- `limit`
- `search`
- `date`
- `time`
- `department_id`

Purpose:

- Shortcut list for feedback received by the faculty

#### GET `/faculty/feedbacks/:feedback_id`

Purpose:

- One feedback detail record

### Available Schedule

The backend already supports faculty schedule management. Keep schedule-related UI under the faculty app, separate from admin screens.

## Student Routes

Base prefix planned for later:

```txt
/student
```

Current status:

- No dedicated student-app route module is registered yet in [src/server.ts](C:/Users/lenovo/Documents/GitHub/CBSPentagonTech/cbs-backend/src/server.ts).
- Student-related logic currently exists mainly in admin management routes and shared auth/provisioning routes.

Recommended future student sections for this README:

- Student profile
- Student appointments
- Student booking flow
- Student feedbacks
- Student dashboard

## Frontend Notes

### Suggested token flow in React

1. Call `POST /auth/login`
2. Save the returned token in app state or secure storage
3. Send `Authorization: Bearer <token>` on protected requests
4. Use `POST /auth/get-user-info` after app boot to restore the logged-in user

### Suggested route grouping in the frontend

- Admin pages should only use `/admin/*` plus shared `/auth/*`
- Faculty pages should only use `/faculty/*` plus shared `/auth/*`
- Student pages should later use `/student/*` plus shared `/auth/*`

### Recommended API client structure

- `authApi.ts`
- `adminApi.ts`
- `facultyApi.ts`
- `studentApi.ts`

>>>>>>> 4cad46735f85cc9519cc7c5adafd0e792a6c93fa
