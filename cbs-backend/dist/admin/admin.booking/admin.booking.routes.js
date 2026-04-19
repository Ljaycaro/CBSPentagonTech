import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.booking.controller";
export default async function adminBookingRoutes(fastify) {
    // List bookings for the table
    fastify.get("/bookings", { preHandler: [requireAuth, requirePermission("admin:bookings:view")] }, C.listBookings);
    // Optional: update a booking status (cancel/confirm/finish)
    fastify.patch("/bookings/:appointment_id/status", { preHandler: [requireAuth, requirePermission("admin:bookings:manage")] }, C.updateBookingStatus);
}
//# sourceMappingURL=admin.booking.routes.js.map