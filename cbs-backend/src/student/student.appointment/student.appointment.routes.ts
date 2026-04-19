import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./student.appointment.controller";

export default async function studentAppointmentRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/appointments/upcoming",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.listUpcomingAppointments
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
