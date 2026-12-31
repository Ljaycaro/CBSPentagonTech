import type { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.schedule.controller";
import type { PreviewBody } from "./admin.schedule.service";

export default async function adminScheduleRoutes(fastify: FastifyInstance) {
  // Proposes slots for pending requests. Read-only: nothing is saved.
  fastify.post<{ Body: PreviewBody }>(
    "/schedule/preview",
    { preHandler: [requireAuth, requirePermission("admin:bookings:view")] },
    C.previewSchedule
  );
}
