import { requireAuth, requirePermission } from "../auth/auth.middleware";
import * as C from "./faculty.controller";
export default async function facultyRoutes(fastify) {
    fastify.get("/appointments/pending", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.listPendingAppointments);
    fastify.get("/appointments/upcoming", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.listUpcomingAppointments);
    fastify.get("/appointments/calendar", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.getCalendarAppointments);
    fastify.get("/appointments/:appointment_id", { preHandler: [requireAuth, requirePermission("faculty:appointments:view")] }, C.getAppointmentDetail);
    fastify.patch("/appointments/:appointment_id/status", { preHandler: [requireAuth, requirePermission("faculty:appointments:manage")] }, C.reviewAppointment);
}
//# sourceMappingURL=faculty.routes.js.map