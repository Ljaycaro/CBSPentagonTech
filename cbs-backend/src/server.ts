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
import notificationRoutes from "./notification/notification.routes";
import db from "./db";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import path from "path";

const fastify = Fastify({ logger: true });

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
fastify.register(studentFeedbackRoutes, { prefix: "/student" });
fastify.register(studentProfileRoutes, { prefix: "/student" });
//notification routes
fastify.register(notificationRoutes, { prefix: "/api" });
async function start() {
  try {
    await fastify.register(cors, {
      origin: "*",
      credentials: true,
    });

    fastify.register(fastifyStatic, {
      root: path.join(__dirname, '../../cbs-admin-web/dist'), // Path to your React build
      prefix: '/', 
      wildcard: false, // Disable wildcard to serve index.html for all routes
    });

    fastify.get("/health/db", async (_req, reply) => {
      try {
        await db.raw("SELECT 1");
        return reply.send({ ok: true, db: "connected" });
      } catch (e: any) {
        return reply.status(500).send({ ok: false, db: "down", error: e.message });
      }
    });

    // serve static files
    fastify.setNotFoundHandler((req, reply) => {
      return reply.sendFile('index.html');
    });

    await db.raw("SELECT 1");
    fastify.log.info(" Database connected");

    await fastify.listen({ port: 3000, host: "0.0.0.0" });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();