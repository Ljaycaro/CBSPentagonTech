// src/auth/auth.routes.ts
import type { FastifyInstance } from "fastify";
import * as AuthController from "./auth.controller";
import { requireAuth, requirePermission } from "./auth.middleware";
import type { RegisterFacultyDTO, RegisterStudentDTO } from "./auth.type";

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.post("/login", AuthController.login);
  fastify.post("/forgot-password", AuthController.forgotPassword);
  fastify.post("/reset-password", AuthController.resetForgottenPassword);

  // Admin-only provision (system_admin or faculty_admin, via permission)
  fastify.post<{ Body: RegisterStudentDTO }>(
    "/register/student",
    { preHandler: [requireAuth, requirePermission("admin:users:provision")] },
    AuthController.registerStudent
  );

  fastify.post<{ Body: RegisterFacultyDTO }>(
    "/register/faculty",
    { preHandler: [requireAuth, requirePermission("admin:users:provision")] },
    AuthController.registerFaculty
  );

  fastify.post<{ Body: { old_password: string; new_password: string } }>(
    "/change-password",
    { preHandler: [requireAuth] },
    AuthController.changePassword
  );

  fastify.post(
    "/logout",
    { preHandler: [requireAuth] },
    AuthController.logoutSafe
  );

  fastify.post(
    "/logout-all",
    { preHandler: [requireAuth] },
    AuthController.logoutAll
  );

  fastify.post(
    "/get-user-info",
    { preHandler: [requireAuth] },
    AuthController.getLoggedInUserInfo
  );

  fastify.get(
    "/get-user-type",
    { preHandler: [requireAuth] },
    AuthController.getUserType
  );
}

