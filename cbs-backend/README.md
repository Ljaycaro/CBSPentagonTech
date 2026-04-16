# CBS Backend

## Setup

Run migrations and seeds:

```bash
npm run migrate:latest
npm run seed
```

## API cURL Commands

Set base URL:

```bash
export BASE_URL="http://localhost:3000"
```

### Health

```bash
curl -i "$BASE_URL/health/db"
```

### Auth

```bash
# Login
curl -i -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@example.com","password":"your_password"}'
```

```bash
# Save token from login response
export TOKEN="PASTE_TOKEN_HERE"
```

```bash
# Forgot password (public)
curl -i -X POST "$BASE_URL/auth/forgot-password" \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@example.com"}'
```

```bash
# Reset password (public)
curl -i -X POST "$BASE_URL/auth/reset-password" \
  -H "Content-Type: application/json" \
  -d '{"token":"PASTE_RESET_TOKEN","new_password":"newStrongPass123"}'
```

```bash
# Register student (requires admin:users:provision)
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

```bash
# Register faculty (requires admin:users:provision)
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

```bash
# Change password (auth required)
curl -i -X POST "$BASE_URL/auth/change-password" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"old_password":"old_pass","new_password":"new_pass"}'
```

```bash
# Get logged-in user info (auth required)
curl -i -X POST "$BASE_URL/auth/get-user-info" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Logout current token (auth required)
curl -i -X POST "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Logout all sessions (auth required)
curl -i -X POST "$BASE_URL/auth/logout-all" \
  -H "Authorization: Bearer $TOKEN"
```

### Admin Bookings

```bash
# List bookings (requires admin:bookings:view)
curl -i "$BASE_URL/admin/bookings?page=1&limit=20&search=&status=pending&priority=high&sort=latest&date=2026-03-04&month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Update booking status (requires admin:bookings:manage)
curl -i -X PATCH "$BASE_URL/admin/bookings/APPOINTMENT_ID_HERE/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmed","notes":"Approved by admin"}'
```

### Admin Feedback

```bash
# List feedbacks (requires admin:feedback:view)
curl -i "$BASE_URL/admin/feedbacks?range=week&search=&page=1&limit=12" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Set feedback visibility (requires admin:feedback:manage)
curl -i -X PATCH "$BASE_URL/admin/feedbacks/FEEDBACK_ID_HERE/visibility" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"is_visible":true}'
```

### Admin Students

```bash
# List students (requires admin:students:view)
curl -i "$BASE_URL/admin/students?page=1&limit=20&search=&sort=latest" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Student overview (requires admin:students:detail)
curl -i "$BASE_URL/admin/students/STUDENT_ID_HERE/overview?month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

### Admin Faculty

```bash
# List faculty (requires admin:faculty:view)
curl -i "$BASE_URL/admin/faculty?page=1&limit=20&search=" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Faculty overview (requires admin:faculty:bookings:view)
curl -i "$BASE_URL/admin/faculty/FACULTY_ID_HERE/overview?month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Remove faculty (requires admin:users:remove)
curl -i -X DELETE "$BASE_URL/admin/faculty/FACULTY_ID_HERE" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"confirm":true}'
```

### Admin Dashboard

```bash
# Dashboard (requires admin:dashboard:view)
curl -i "$BASE_URL/admin/dashboard?month=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

### Faculty Appointments

```bash
# Pending appointments for the logged-in faculty (requires faculty:appointments:view)
curl -i "$BASE_URL/faculty/appointments/pending?page=1&limit=20&search=" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Upcoming appointments for the logged-in faculty (requires faculty:appointments:view)
curl -i "$BASE_URL/faculty/appointments/upcoming?page=1&limit=20&search=" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Calendar data for the logged-in faculty (requires faculty:appointments:view)
curl -i "$BASE_URL/faculty/appointments/calendar?month=2026-04&date=2026-04-17" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Appointment detail for faculty review (requires faculty:appointments:view)
curl -i "$BASE_URL/faculty/appointments/APPOINTMENT_ID_HERE" \
  -H "Authorization: Bearer $TOKEN"
```

```bash
# Accept a pending appointment (requires faculty:appointments:manage)
curl -i -X PATCH "$BASE_URL/faculty/appointments/APPOINTMENT_ID_HERE/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"accept","notes":"See you at the scheduled time."}'
```

```bash
# Reject a pending appointment (requires faculty:appointments:manage)
curl -i -X PATCH "$BASE_URL/faculty/appointments/APPOINTMENT_ID_HERE/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"reject","notes":"Please reschedule for another available slot."}'
```
