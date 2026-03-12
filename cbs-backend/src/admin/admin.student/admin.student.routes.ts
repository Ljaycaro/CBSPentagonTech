import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.student.controller";

export default async function adminStudentRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/students",
    { preHandler: [requireAuth, requirePermission("admin:students:view")] },
    C.listStudents
  );

  fastify.get<{
    Params: { student_id: string };
    Querystring: { month?: string };
  }>(
    "/students/:student_id/overview",
    { preHandler: [requireAuth, requirePermission("admin:students:detail")] },
    C.studentOverview
  );

  // fastify.get(
  //   "/student-count",
  //   { preHandler: [requireAuth, requirePermission("admin:students:view")] },
  //   C.countStudents
  // )
}