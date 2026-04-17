import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./faculty.appointment.controller";

export default async function facultyAppointmentRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/appointments/pending",
    { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] },
    C.listPendingAppointments
  );

  fastify.get(
    "/appointments/upcoming",
    { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] },
    C.listUpcomingAppointments
  );

  fastify.get(
    "/appointments/history",
    { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] },
    C.listAppointmentHistory
  );

  fastify.get(
    "/appointments/calendar",
    { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] },
    C.getCalendarAppointments
  );

  fastify.get<{ Params: { appointment_id: string } }>(
    "/appointments/:appointment_id",
    { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] },
    C.getAppointmentDetail
  );

  fastify.patch<{
    Params: { appointment_id: string };
    Body: { action?: string; status?: string; notes?: string | null };
  }>(
    "/appointments/:appointment_id/status",
    { preHandler: [requireAuth, requirePermission("faculty:appointments:manage")] },
    C.reviewAppointment
  );

  fastify.patch<{
    Params: { appointment_id: string };
    Body: { priority?: string };
  }>(
    "/appointments/:appointment_id/priority",
    { preHandler: [requireAuth, requirePermission("faculty:appointments:manage")] },
    C.updateAppointmentPriority
  );
}
