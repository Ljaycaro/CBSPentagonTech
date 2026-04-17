import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./faculty.appointment.controller";
export default async function facultyAppointmentRoutes(fastify) {
    fastify.get("/appointments/pending", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.listPendingAppointments);
    fastify.get("/appointments/upcoming", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.listUpcomingAppointments);
    fastify.get("/appointments/history", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.listAppointmentHistory);
    fastify.get("/appointments/calendar", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.getCalendarAppointments);
    fastify.get("/appointments/:appointment_id", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.getAppointmentDetail);
    fastify.patch("/appointments/:appointment_id/status", { preHandler: [requireAuth, requirePermission("faculty:appointments:manage")] }, C.reviewAppointment);
    fastify.patch("/appointments/:appointment_id/priority", { preHandler: [requireAuth, requirePermission("faculty:appointments:manage")] }, C.updateAppointmentPriority);
}
//# sourceMappingURL=faculty.appointment.routes.js.map