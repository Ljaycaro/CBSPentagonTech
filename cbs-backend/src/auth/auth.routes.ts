// src/auth/auth.routes.ts
import { FastifyInstance } from "fastify";
import * as AuthController from "./auth.controller";
import { requireAuth, requirePermission } from "./auth.middleware";
import { RegisterDTO } from "./auth.type";

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.post("/login", AuthController.login);

  // Admin-only provision (system_admin or faculty_admin, via permission)
  fastify.post<{ Body: RegisterDTO }>(
    "/provision",
    { preHandler: [requireAuth, requirePermission("admin:users:provision")] },
    AuthController.register
  );

  fastify.post<{ Body: { old_password: string; new_password: string } }>(
    "/change-password",
    { preHandler: [requireAuth] },
    AuthController.changePassword
  );

  fastify.post(
    "/logout",
    { preHandler: [requireAuth] },
    AuthController.logout
  );

  fastify.post(
    "/logout-all",
    { preHandler: [requireAuth] },
    AuthController.logoutAll
  );
}
