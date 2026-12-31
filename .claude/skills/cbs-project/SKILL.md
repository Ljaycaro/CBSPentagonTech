---
name: cbs-project
description: Conventions, commands and pitfalls for the CBS (Consultation Booking System) repo. Use when adding, changing, debugging, reviewing or running anything in cbs-backend (Fastify/Knex/MySQL API, migrations, seeds, permissions, bookings, constraint scheduler) or cbs-admin-web (React admin dashboard), including local setup.
---

# CBS project guide

Students book consultations with faculty; admins oversee everything from a web dashboard.

| Folder | What it is |
|---|---|
| `cbs-backend/` | TypeScript, Fastify 5, Knex, MySQL 8. Runs on port 3000 |
| `cbs-backend/python-microservice/` | FastAPI constraint scheduler, needed only for the Scheduler page. Runs on port 8000 |
| `cbs-admin-web/` | React 19, Vite, Bootstrap + MUI. Runs on port 5173 |
| `cbs-mobile/` | Empty here: a submodule with no `.gitmodules`. The source is in another repo |

The full API reference is `cbs-backend/README.md`. Search it for the route you need, and update it when you change a route.

## Commands

Run these inside the relevant folder. The root `package.json` is not used to run anything.

| Task | Folder | Command |
|---|---|---|
| Run the API | `cbs-backend` | `npm run dev` |
| Type-check the API | `cbs-backend` | `npx tsc --noEmit` |
| Apply migrations | `cbs-backend` | `npm run migrate:latest` |
| New migration | `cbs-backend` | `npm run migrate:make -- <name>` |
| Run the dashboard | `cbs-admin-web` | `npm run dev` |
| Check the dashboard | `cbs-admin-web` | `npm run build` and `npm run lint` |
| Run the scheduler | `cbs-backend/python-microservice` | `.venv/bin/uvicorn constraint_scheduler.app:app --port 8000` |
| Test the scheduler | `cbs-backend/python-microservice` | `.venv/bin/python -m unittest -v constraint_scheduler.test_solver` |

Only the scheduler has automated tests. Verify API and dashboard changes with the type-check or build plus real requests to the running API, and say which of these you did.

`npm run build` in `cbs-admin-web` writes `dist/`, which the API on port 3000 also serves. Restart the API after a build, or that page goes blank.

**Destructive commands: ask the user first unless the database is known to be empty or disposable.**
- `npm run seed` deletes existing users, appointments, feedback and roles before inserting sample data.
- `npm run db:reset` and `npm run rebuild-db` drop the `cbs_db` database. The name is hardcoded, whatever `DB_NAME` says.

## Local setup

1. Start MySQL 8 with a `cbs_db` database.
2. Copy `.env.example` to `.env` in both app folders. Set `DB_USER` and `DB_PASSWORD` in the backend one.
3. Run `npm install` in both folders, then migrate, and seed if the database is empty.
4. Check `http://localhost:3000/health/db` returns `"ok": true`.

The API exits at startup if it can't reach the database. Sample accounts are in the backend README. On the dashboard, log in with the **email** (`admin@nddu.edu.ph`), because the login field rejects plain usernames.

Never commit `.env` files. Anything prefixed `VITE_` is visible in the browser, so it must not be a secret.

### Setting up on a Mac

Install Node 20+, Python 3.11+ and Docker Desktop, then create the database once:

```bash
docker run -d --name cbs-mysql -p 3306:3306 -e MYSQL_ROOT_PASSWORD=<choose-one> -e MYSQL_DATABASE=cbs_db mysql:8
```

Later, start it with `docker start cbs-mysql`. In `cbs-backend/.env` set `DB_USER=root` and `DB_PASSWORD` to the password you chose. For the scheduler, create its environment in `cbs-backend/python-microservice`:

```bash
python3 -m venv .venv
.venv/bin/pip install -r constraint_scheduler/requirements.txt
```

`.env`, `node_modules` and `.venv` are not in git, so create them on each machine.

## Backend conventions

Each feature lives in `src/<role>/<role>.<feature>/` with three files:

- `*.routes.ts`: paths and `preHandler` guards only
- `*.controller.ts`: reads the request, calls the service, sends the reply
- `*.service.ts`: validation, authorization scope, queries and response shape

Register a new routes file in `src/server.ts` under its role prefix (`/admin`, `/faculty`, `/student`, `/auth`, `/api`).

**Guards.** Role-specific routes use both, in this order:

```ts
{ preHandler: [requireAuth, requirePermission("student:app:access")] }
```

A new permission must be added to `seeds/010_rbac.ts` and assigned to its groups there. Existing databases also need a migration, since re-seeding wipes data.

**Data scope.** A permission says what kind of action is allowed, not whose data. Services must also limit the rows:
- Admin: use `getActorContext()` and `isOutsideScope()` from `src/auth/auth.middleware.ts`. A `faculty_admin` only sees their own department.
- Faculty and student: resolve the profile from the logged-in `user_id` and filter by its `faculty_id` or `student_id`. Never trust an ID from the client to decide ownership.

**Errors.** In new code, throw `badRequest`, `forbidden` or `notFound` from `src/utils/http-error.ts` and catch with `sendError(reply, err)`. Some older controllers always return 400; don't copy that. The response shape is `{ error: string }`.

**Pagination.** Use `parsePage`, `parseMonth` and `parseDate` from `src/utils/pagination.ts`. Lists return `{ page, limit, total, data }`.

**Dates.** Use `src/utils/date.ts` (`todayLocal`, `nowLocalTime`, `toDateKey`, `addDays`). Don't use `toISOString().slice(0, 10)` for "today": in the Philippines (UTC+8) it gives yesterday until 08:00. `src/db.ts` returns DATE columns as `YYYY-MM-DD` strings; keep them as strings.

**Database.** Tables are named `tb_*` with string UUID keys. Never edit a migration that has been applied; add a new one with a working `down`.

**Notifications** are stored in memory, so they vanish on restart.

## Booking rules

The logic is in `bookAppointment()` in `src/student/student.appointment/student.appointment.service.ts`.

- Keep the conflict checks and the insert in one transaction that locks the faculty and student rows with `forUpdate()`. No unique index backs this up any more, so removing the locks allows double booking.
- `rejected` and `cancelled` appointments free their slot. All other statuses block it.
- Two times overlap when `startA < endB && endA > startB`.
- Status lists are repeated in several services. When adding or renaming a status, search `src` for `STATUSES` and update every list.
- Day numbering differs: the API stores labels (`Sun`, `Mon`, ...), while the Python scheduler uses `0` = Monday.

## Dashboard conventions

- Call the API through `useAjax()` (`src/hooks/useAjax.tsx`), with no leading slash: `ajax.get("admin/bookings")`. It only has `get` and `post`; add other methods there rather than calling `fetch` directly.
- `useAjax` does not throw on 4xx or 5xx. Check the result for `error` and show it to the user.
- Put data fetching in `src/hooks/api/useFetch*.tsx` and response types in `src/dto/`.
- Dashboard pages are not routes. To add one, create it in `src/views/dashboard/mainview/` and add a `SidebarNavItem` in `sidebar/Sidebar.tsx` that calls `setMainView(<Page />)`.
- Style with Bootstrap classes, `bi` icons and the CSS variables in `src/index.css`.
- Call React hooks only at the top level of a component or hook, never inside a handler.

## Before finishing

1. Type-check or build each app you changed.
2. For a new or changed route, try it with an allowed role, a role that should get 403, and another user's record.
3. Update the backend README if routes, environment variables or scripts changed.
