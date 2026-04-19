import * as AuthController from "./auth.controller";
import { requireAuth, requirePermission } from "./auth.middleware";
export default async function authRoutes(fastify) {
    fastify.post("/login", AuthController.login);
    fastify.post("/forgot-password", AuthController.forgotPassword);
    fastify.post("/reset-password", AuthController.resetForgottenPassword);
    // Admin-only provision (system_admin or faculty_admin, via permission)
    fastify.post("/register/student", { preHandler: [requireAuth, requirePermission("admin:users:provision")] }, AuthController.regiterStudent);
    fastify.post("/register/faculty", { preHandler: [requireAuth, requirePermission("admin:users:provision")] }, AuthController.registerFaculty);
    fastify.post("/change-password", { preHandler: [requireAuth] }, AuthController.changePassword);
    fastify.post("/logout", { preHandler: [requireAuth] }, AuthController.logoutSafe);
    fastify.post("/logout-all", { preHandler: [requireAuth] }, AuthController.logoutAll);
    fastify.post("/get-user-info", { preHandler: [requireAuth] }, AuthController.getLoggedInUserInfo);
}
//# sourceMappingURL=auth.routes.js.map