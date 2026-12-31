import authRoutes from "./auth/auth.routes";
import Fastify from "fastify";
import adminFacultyRoutes from "./admin/admin.faculty/admin.faculty.routes";
import adminDashboardRoutes from "./admin/admin.dashboard/admin.dashboard.routes";
import adminStudentRoutes from "./admin/admin.student/admin.student.routes";
import adminFeedbackRoutes from "./admin/admin.feedback/admin.feedback.routes";
import adminBookingRoutes from "./admin/admin.booking/admin.booking.routes";
import facultyAppointmentRoutes from "./faculty/faculty.appointment/faculty.appointment.routes";
import facultyFeedbackRoutes from "./faculty/faculty.feedback/faculty.feedback.routes";
import facultyProfileRoutes from "./faculty/faculty.profile/faculty.profile.routes";
import studentFacultyRoutes from "./student/student.faculty/student.faculty.routes";
import studentAppointmentRoutes from "./student/student.appointment/student.appointment.routes";
import studentFeedbackRoutes from "./student/student.feedback/student.feedback.routes";
import studentProfileRoutes from "./student/student.profile/student.profile.routes";
import adminScheduleRoutes from "./admin/admin.schedule/admin.schedule.routes";
import notificationRoutes from "./notification/notification.routes";
import db from "./db";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import path from "path";
import fs from "fs";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
// Allowed browser origins, comma-separated. Defaults to "*" (any origin).
// Auth uses Bearer tokens, not cookies, so credentials aren't needed for "*".
const CORS_ORIGIN = (process.env.CORS_ORIGIN || "*").trim();
// Built admin web app, served by this server in production.
const ADMIN_WEB_DIST = path.join(__dirname, "../../cbs-admin-web/dist");

const fastify = Fastify({ logger: true });

//admin routes
fastify.register(adminBookingRoutes, { prefix: "/admin" });
fastify.register(adminFeedbackRoutes, { prefix: "/admin" });
fastify.register(adminStudentRoutes, { prefix: "/admin" });
fastify.register(adminFacultyRoutes, { prefix: "/admin" });
fastify.register(adminDashboardRoutes, { prefix: "/admin" });
fastify.register(adminScheduleRoutes, { prefix: "/admin" });
//faculty routes
fastify.register(facultyAppointmentRoutes, { prefix: "/faculty" });
fastify.register(facultyFeedbackRoutes, { prefix: "/faculty" });
fastify.register(facultyProfileRoutes, { prefix: "/faculty" });
fastify.register(authRoutes, { prefix: "/auth" });
//student routes
fastify.register(studentFacultyRoutes, { prefix: "/student" });
fastify.register(studentAppointmentRoutes, { prefix: "/student" });
fastify.register(studentFeedbackRoutes, { prefix: "/student" });
fastify.register(studentProfileRoutes, { prefix: "/student" });
//notification routes
fastify.register(notificationRoutes, { prefix: "/api" });
async function start() {
  try {
    await fastify.register(cors, {
      origin: CORS_ORIGIN === "*" ? "*" : CORS_ORIGIN.split(",").map((o) => o.trim()),
      // browsers reject credentials with a wildcard origin
      credentials: CORS_ORIGIN !== "*",
    });

    const hasAdminWeb = fs.existsSync(path.join(ADMIN_WEB_DIST, "index.html"));
    if (hasAdminWeb) {
      fastify.register(fastifyStatic, {
        root: ADMIN_WEB_DIST,
        prefix: "/",
        wildcard: false,
      });
    } else {
      fastify.log.warn(`Admin web build not found at ${ADMIN_WEB_DIST}; serving API only`);
    }

    fastify.get("/health/db", async (_req, reply) => {
      try {
        await db.raw("SELECT 1");
        return reply.send({ ok: true, db: "connected" });
      } catch (e) {
        fastify.log.error(e);
        // don't leak driver error details to clients
        return reply.status(500).send({ ok: false, db: "down" });
      }
    });

    // SPA fallback: browser page loads (GET + Accept: text/html) get the React app's
    // index.html so client-side routes survive a reload. Everything else — API
    // typos, wrong methods — gets a JSON 404 instead of a 200 HTML page.
    fastify.setNotFoundHandler((req, reply) => {
      const wantsHtml = req.method === "GET" && String(req.headers.accept ?? "").includes("text/html");
      if (hasAdminWeb && wantsHtml) return reply.sendFile("index.html");
      return reply.status(404).send({ error: `Route ${req.method} ${req.url} not found` });
    });

    await db.raw("SELECT 1");
    fastify.log.info("Database connected");

    await fastify.listen({ port: PORT, host: HOST });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();