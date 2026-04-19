@ -5,19 +5,19 @@ import authRoutes from "./auth/auth.routes";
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

import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import path from "path";

// 1. In CommonJS, __dirname is globally available. 
// No need for fileURLToPath anymore.
const distPath = path.join(__dirname, "../../cbs-admin-web/dist");

const fastify = Fastify({ logger: true });

// 2. Health check route (Synchronous registration)


fastify.get("/health/db", async (_req, reply) => {
  try {
    await db.raw("SELECT 1");
@ -27,35 +27,24 @@ fastify.get("/health/db", async (_req, reply) => {
  }
});

// 3. Register Routes (Synchronous registration)
// Routes

//admin routes
fastify.register(adminBookingRoutes, { prefix: "/admin" });
fastify.register(adminFeedbackRoutes, { prefix: "/admin" });
fastify.register(adminStudentRoutes, { prefix: "/admin" });
fastify.register(adminFacultyRoutes, { prefix: "/admin" });
fastify.register(adminDashboardRoutes, { prefix: "/admin" });
//faculty routes
fastify.register(facultyAppointmentRoutes, { prefix: "/faculty" });
fastify.register(facultyFeedbackRoutes, { prefix: "/faculty" });
fastify.register(facultyProfileRoutes, { prefix: "/faculty" });
fastify.register(authRoutes, { prefix: "/auth" });
//student routes
fastify.register(studentFacultyRoutes, { prefix: "/student" });
fastify.register(studentAppointmentRoutes, { prefix: "/student" });

fastify.setNotFoundHandler((_req, reply) => {
  return reply.sendFile("index.html");
});

// 4. Main Entry Point
async function start() {
  try {
    // MOVE AWAITS INSIDE HERE: This prevents Node from forcing ESM mode
    await fastify.register(cors, {
      origin: "http://localhost:5173",
      credentials: true,
    });

    await fastify.register(fastifyStatic, {
      root: distPath,
      prefix: "/",
      wildcard: false,
    });

    await db.raw("SELECT 1");
    fastify.log.info("Database connected");
    fastify.log.info(" Database connected");

    await fastify.listen({ port: 3000, host: "0.0.0.0" });
  } catch (err) {
@ -64,4 +53,4 @@ async function start() {
  }
  }
}

start();
