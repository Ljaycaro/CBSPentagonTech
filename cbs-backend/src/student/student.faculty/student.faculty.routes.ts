import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./student.faculty.controller";

export default async function studentFacultyRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/faculties",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.listFaculties
  );

  fastify.get<{ Params: { faculty_id: string } }>(
    "/faculties/:faculty_id",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.getFacultyDetail
  );

  fastify.get<{ Params: { faculty_id: string } }>(
    "/faculties/:faculty_id/availability",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.getFacultyAvailability
  );
}
