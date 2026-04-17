# CBS Backend API Reference

Frontend-oriented reference for connecting the React app to this backend.

## Setup

Run migrations and seeds:

```bash
npm run migrate:latest
npm run seed
```

Local API base URL:

```txt
http://localhost:3000
```

## Conventions

### Auth header

Use this header for protected routes:

```http
Authorization: Bearer <token>
```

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

Body:

```json
{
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
```

### POST `/auth/reset-password`

Public reset-password request.

Body:

```json
{
  "token": "PASTE_RESET_TOKEN",
  "new_password": "newStrongPass123"
}
```

### POST `/auth/change-password`

Protected route for the currently logged-in user.

Body:

```json
{
  "old_password": "old_pass",
  "new_password": "new_pass"
}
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

Query:

- `month`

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

Body:

```json
{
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

