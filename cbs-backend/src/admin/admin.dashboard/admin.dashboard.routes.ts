import type { FastifyInstance } from "fastify";
import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from "./admin.dashboard.controller";

export default async function adminDashboardRoutes(fastify: FastifyInstance) {
  fastify.get<{ Querystring: { month?: string } }>(
    "/dashboard",
    { preHandler: [requireAuth, requirePermission("admin:dashboard:view")] },
    C.getDashboard
  );

  fastify.get<{ Querystring: { start_date?: string; end_date?: string } }>(
    "/dashboard/analytics",
    { preHandler: [requireAuth, requirePermission("admin:dashboard:view")] },
    C.getAnalytics
  );
}
