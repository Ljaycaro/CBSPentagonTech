import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./faculty.feedback.controller";
export default async function facultyFeedbackRoutes(fastify) {
    fastify.post("/appointments/:appointment_id/feedbacks", { preHandler: [requireAuth, requirePermission("faculty:feedback:manage")] }, C.createAppointmentFeedback);
    fastify.get("/feedbacks", { preHandler: [requireAuth, requirePermission("faculty:feedback:view")] }, C.listFacultyFeedbacks);
    fastify.get("/feedbacks/received", { preHandler: [requireAuth, requirePermission("faculty:feedback:view")] }, C.listReceivedFeedbacks);
    fastify.get("/feedbacks/:feedback_id", { preHandler: [requireAuth, requirePermission("faculty:feedback:view")] }, C.getFacultyFeedbackDetail);
}
//# sourceMappingURL=faculty.feedback.routes.js.map