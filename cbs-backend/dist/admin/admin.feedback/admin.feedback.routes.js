import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.feedback.controller";
export default async function adminFeedbackRoutes(fastify) {
    // List feedback cards
    fastify.get("/feedbacks", { preHandler: [requireAuth, requirePermission("admin:feedback:view")] }, C.listFeedbacks);
    fastify.patch("/feedbacks/:feedback_id/visibility", { preHandler: [requireAuth, requirePermission("admin:feedback:manage")] }, C.setFeedbackVisibility);
}
//# sourceMappingURL=admin.feedback.routes.js.map