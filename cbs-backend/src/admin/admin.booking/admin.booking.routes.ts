import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.booking.controller";

export default async function adminBookingRoutes(fastify: FastifyInstance) {
  // List bookings for the table
  fastify.get(
    "/bookings",
    { preHandler: [requireAuth, requirePermission("admin:bookings:view")] },
    C.listBookings
  );

  // Optional: update a booking status (cancel/confirm/finish)
  fastify.patch<{
    Params: { appointment_id: string };
    Body: { status: string; notes?: string | null };
  }>(
    "/bookings/:appointment_id/status",
    { preHandler: [requireAuth, requirePermission("admin:bookings:manage")] },
    C.updateBookingStatus
  );

  fastify.get(
    "/booking-priority",
    { preHandler: [requireAuth, requirePermission("admin:bookings:view")] },
    C.listPriorities
  );
}