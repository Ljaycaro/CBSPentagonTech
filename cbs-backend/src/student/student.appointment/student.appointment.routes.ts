import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./student.appointment.controller";

export default async function studentAppointmentRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/appointments/upcoming",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.listUpcomingAppointments
  );

  fastify.get(
    "/appointments/history",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.listAppointmentHistory
  );

  fastify.get(
    "/appointments/calendar",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.getCalendarAppointments
  );

  fastify.get<{ Params: { appointment_id: string } }>(
    "/appointments/:appointment_id",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.getAppointmentDetail
  );

  fastify.get<{ Params: { date: string } }>(
    "/appointments-today/:date",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.listAllAppointmentsByDate
  );

  fastify.post<{
    Body: {
      faculty_id?: string;
      date?: string;
      time_start?: string;
      time_end?: string;
      topic?: string;
      reason?: string;
    };
  }>(
    "/appointments",
    { preHandler: [requireAuth, requirePermission("student:appointments:book")] },
    C.bookAppointment
  );
}
