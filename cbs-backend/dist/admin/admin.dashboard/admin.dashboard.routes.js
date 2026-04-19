import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from './admin.dashboard.controller';
export default async function adminDashboardRoutes(fastify) {
    fastify.get('/dashboard', { preHandler: [requireAuth, requirePermission('admin:dashboard:view')] }, C.getDashboard);
}
//# sourceMappingURL=admin.dashboard.routes.js.map