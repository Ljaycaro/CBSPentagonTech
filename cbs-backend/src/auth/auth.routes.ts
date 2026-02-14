// src/auth/auth.routes.ts
import { FastifyInstance } from "fastify";
import * as AuthController from "./auth.controller";

// placeholders: implement properly later
async function requireAuth(req: any, reply: any) {
  // verify token, load user, attach req.user
  // req.user = { user_id: "...", is_admin: true/false }
}

async function requireAdmin(req: any, reply: any) {
  // requireAuth should run first
  if (!req.user?.is_admin) return reply.status(403).send({ error: "Forbidden" });
}

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.post("/login", AuthController.login);

  // Admin-provisioned accounts:
  fastify.post("/register", { preHandler: [requireAuth, requireAdmin] }, AuthController.registerUser);

  // User changes password:
  fastify.post("/change-password", { preHandler: [requireAuth] }, AuthController.changePassword);

fastify.post("/logout", { preHandler: [requireAuth] }, AuthController.logout);
  fastify.post("/logout-all", { preHandler: [requireAuth] }, AuthController.logoutAll);
}


