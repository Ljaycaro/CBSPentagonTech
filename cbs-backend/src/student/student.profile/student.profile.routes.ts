import { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./student.profile.controller";

export default async function studentProfileRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/profile",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.getStudentProfile
  );

  fastify.patch<{
    Body: {
      first_name?: string;
      last_name?: string;
      email?: string;
      profile_photo_url?: string | null;
      contact_number?: string | null;
      gender?: string | null;
      age?: string | null;
    };
  }>(
    "/profile",
    { preHandler: [requireAuth, requirePermission("student:app:access")] },
    C.updateStudentProfile
  );
}
