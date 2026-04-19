import Fastify from "fastify";
import cors from "@fastify/cors";
import db from "./db";
import authRoutes from "./auth/auth.routes";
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

const fastify = Fastify({ logger: true });

fastify.get("/health/db", async (_req, reply) => {
  try {
    await db.raw("SELECT 1");
    return reply.send({ ok: true, db: "connected" });
  } catch (e: any) {
    return reply.status(500).send({ ok: false, db: "down", error: e.message });
  }
});

fastify.register(adminBookingRoutes, { prefix: "/admin" });
fastify.register(adminFeedbackRoutes, { prefix: "/admin" });
fastify.register(adminStudentRoutes, { prefix: "/admin" });
fastify.register(adminFacultyRoutes, { prefix: "/admin" });
fastify.register(adminDashboardRoutes, { prefix: "/admin" });

fastify.register(facultyAppointmentRoutes, { prefix: "/faculty" });
fastify.register(facultyFeedbackRoutes, { prefix: "/faculty" });
fastify.register(facultyProfileRoutes, { prefix: "/faculty" });

fastify.register(studentFacultyRoutes, { prefix: "/student" });
fastify.register(studentAppointmentRoutes, { prefix: "/student" });

fastify.register(authRoutes, { prefix: "/auth" });

async function start() {
  try {
    await fastify.register(cors, {
      origin: "http://localhost:5173",
      credentials: true,
    });

    await db.raw("SELECT 1");
    fastify.log.info("Database connected");

    await fastify.listen({ port: 3000, host: "0.0.0.0" });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
