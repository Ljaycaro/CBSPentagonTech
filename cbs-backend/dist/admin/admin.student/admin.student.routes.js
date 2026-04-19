import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.student.controller";
export default async function adminStudentRoutes(fastify) {
    fastify.get("/students", { preHandler: [requireAuth, requirePermission("admin:students:view")] }, C.listStudents);
    fastify.get("/students/:student_id/overview", { preHandler: [requireAuth, requirePermission("admin:students:detail")] }, C.studentOverview);
    // fastify.get(
    //   "/student-count",
    //   { preHandler: [requireAuth, requirePermission("admin:students:view")] },
    //   C.countStudents
    // )
}
//# sourceMappingURL=admin.student.routes.js.map