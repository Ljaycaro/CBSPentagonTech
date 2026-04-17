import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./faculty.profile.controller";

export default async function facultyProfileRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/profile",
    { preHandler: [requireAuth, requirePermission("faculty:app:access")] },
    C.getFacultyProfile
  );
}
