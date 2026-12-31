# CBS: Consultation Booking System

A platform for booking consultations between students and faculty. Students find a faculty member, pick an open time slot and book a consultation. Faculty review requests, manage their schedule and exchange feedback with students. Administrators oversee bookings, users and feedback from a web dashboard.

Built by **Pentagon Technologies**.

## My role

I built the backend, plus front-end pages including the login and calendar.

## Screenshots

### Login
<img src="docs/screenshots/login.png" alt="Login page" width="400">

### Analytics
![Analytics dashboard with demand cards and priority chart](docs/screenshots/analytics.png)

### Calendar
![Calendar with bookings and priority markers](docs/screenshots/calendar.png)

### Scheduler
![Scheduler preview of proposed consultation slots](docs/screenshots/scheduler.png)

### Add faculty
![Add New Faculty form over the faculty list](docs/screenshots/add_faculty.png)

## Components

| Folder | What it is | Stack |
|---|---|---|
| [`cbs-backend/`](./cbs-backend) | REST API: auth and RBAC, booking engine, admin, faculty and student APIs, notifications, plus a Python constraint-scheduling microservice | TypeScript, Fastify, Knex, MySQL · Python, FastAPI |
| [`cbs-admin-web/`](./cbs-admin-web) | Admin dashboard: analytics, bookings calendar, feedback, faculty and student management | React 19, Vite, MUI, React Router |
| `cbs-mobile/` | Mobile app for students and faculty, kept in a separate repository (see note below) | — |

```mermaid
flowchart LR
    Admin[Admin Web<br/>React] -->|REST| API[CBS Backend<br/>Fastify + TypeScript]
    Mobile[Mobile App] -->|REST| API
    API --> DB[(MySQL)]
    API -->|REST| Sched[Constraint Scheduler<br/>Python · FastAPI]
```

## Highlights

- **Role-based access control.** There are four roles: system admin, department (faculty) admin, faculty and student. Permissions are fine-grained, and department admins only see their own department's data.
- **Booking engine.** It checks faculty availability, prevents overlapping bookings for both the faculty and the student, rejects past slots, and makes the check-and-book step atomic so two students can't take the same slot.
- **Appointment workflow.** Bookings move through pending, accepted or rejected, and completed, with priorities, notes and feedback in both directions.
- **Constraint-satisfaction scheduler.** It uses backtracking search to propose conflict-free slots for pending requests, placing high priority first. Admins preview the result before anything changes. The service can also suggest replacement slots after a cancellation.
- **Admin analytics.** The dashboard shows KPIs, booking trends and a priority heat-map calendar.
- **Secure auth.** Session tokens are revocable, passwords are hashed with bcrypt, and password-reset tokens are single-use and stored hashed.

## Quick start

**Prerequisites:** Node.js 20+, MySQL 8. Python 3.11+ is only needed for the scheduler.

```bash
# 1. Backend API (http://localhost:3000)
cd cbs-backend
npm install
cp .env.example .env            # set DB credentials
mysql -u root -p -e "CREATE DATABASE cbs_db;"
npm run migrate:latest && npm run seed
npm run dev

# 2. Admin web (http://localhost:5173), in a second terminal
cd cbs-admin-web
npm install
cp .env.example .env            # VITE_BACKEND_URL=http://localhost:3000
npm run dev

# 3. Scheduler (http://localhost:8000), optional, in a third terminal
cd cbs-backend/python-microservice
python3 -m venv .venv
.venv/bin/pip install -r constraint_scheduler/requirements.txt
.venv/bin/uvicorn constraint_scheduler.app:app --port 8000
```

`npm run seed` replaces existing data with sample data.

Log in to the admin web as `admin@nddu.edu.ph` / `Admin123!` (seed data). More sample accounts and the full API reference are in the [backend README](./cbs-backend/README.md).

**Production:** build the admin web (`npm run build` in `cbs-admin-web`), then run `npm run build && npm start` in `cbs-backend`. The API server also hosts the built dashboard.

## Repository layout

```
.
├── cbs-backend/
│   ├── src/                    # Fastify API (admin / faculty / student / auth / notification)
│   ├── migrations/ seeds/      # database schema and sample data
│   └── python-microservice/    # constraint scheduler (FastAPI)
├── cbs-admin-web/
│   └── src/                    # React dashboard (views, components, hooks, DTOs)
└── cbs-mobile/                 # mobile app (separate repository)
```

## Note on `cbs-mobile`

`cbs-mobile` is recorded as a git submodule, but there is no `.gitmodules` file saying where it comes from. Cloning this repository therefore gives you an empty folder. The mobile app's source lives in its own repository.

## Documentation

- [Backend README](./cbs-backend/README.md): setup, architecture, data model and the full API reference
- [Constraint scheduler](./cbs-backend/python-microservice/constraint_scheduler/README.md): scheduling API and payloads
