import type { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.faculty.controller";

export default async function adminFacultyRoutes(fastify: FastifyInstance) {
  fastify.get<{ Querystring: { search?: string; page?: string; limit?: string } }>(
    "/faculty",
    { preHandler: [requireAuth, requirePermission("admin:faculty:view")] },
    C.listFaculty
  );

  fastify.get<{ Params: { faculty_id: string }; Querystring: { month?: string } }>(
    "/faculty/:faculty_id/overview",
    { preHandler: [requireAuth, requirePermission("admin:faculty:bookings:view")] },
    C.facultyOverview
  );

  fastify.delete<{ Params: { faculty_id: string }; Body: { confirm?: boolean } }>(
    "/faculty/:faculty_id",
    { preHandler: [requireAuth, requirePermission("admin:users:remove")] },
    C.removeFaculty
  );
}
