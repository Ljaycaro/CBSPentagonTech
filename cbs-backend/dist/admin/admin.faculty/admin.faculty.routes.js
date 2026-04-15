import { requireAuth, requirePermission } from "../../auth/auth.middleware";
import * as C from './admin.faculty.controller';
export default async function adminFacultyRoutes(fastify) {
    fastify.get('/faculty', { preHandler: [requireAuth, requirePermission('admin:faculty:view')] }, C.listFaculty);
    fastify.get('/faculty/:faculty_id/overview', { preHandler: [requireAuth, requirePermission('admin:faculty:bookings:view')] }, C.facultyOverview);
    fastify.delete("/faculty/:faculty_id", { preHandler: [requireAuth, requirePermission('admin:users:remove')] }, C.removeFaculty);
}
//# sourceMappingURL=admin.faculty.routes.js.map