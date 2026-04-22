import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.feedback.controller";

export default async function adminFeedbackRoutes(fastify: FastifyInstance) {
  // List feedback cards
  fastify.get(
    "/feedbacks",
    { preHandler: [requireAuth, requirePermission("admin:feedback:view")] },
    C.listFeedbacks
  );

  fastify.patch<{
    Params: { feedback_id: string };
    Body: { is_visible: boolean };
  }>(
    "/feedbacks/:feedback_id/visibility",
    { preHandler: [requireAuth, requirePermission("admin:feedback:manage")] },
    C.setFeedbackVisibility
  );

}