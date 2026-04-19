"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.requirePermission = requirePermission;
exports.getActorContext = getActorContext;
const db_1 = require("../db");
const db_2 = __importDefault(require("../db")); // if you export default knex instance as db, otherwise import from correct file
async function requireAuth(req, reply) {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer "))
        return reply.status(401).send({ error: "Missing token" });
    const token = auth.slice("Bearer ".length).trim();
    const tokenRow = await (0, db_1.tb_auth_token)()
        .where({ token })
        .andWhere("expires_at", ">", new Date())
        .first();
    if (!tokenRow)
        return reply.status(401).send({ error: "Invalid/expired token" });
    const user = await (0, db_1.tb_user)()
        .select("user_id", "school_id", "username", "email", "must_change_password")
        .where({ user_id: tokenRow.user_id })
        .first();
    if (!user)
        return reply.status(401).send({ error: "User not found" });
    req.auth = { token };
    req.user = user;
}
function requirePermission(permissionName) {
    return async (req, reply) => {
        const user_id = req.user?.user_id;
        if (!user_id)
            return reply.status(401).send({ error: "Unauthorized" });
        // join: user_group -> group_permission -> permission
        const rows = await (0, db_2.default)("tb_user_group as ug")
            .join("tb_group_permission as gp", "ug.group_id", "gp.group_id")
            .join("tb_permission as p", "gp.permission_id", "p.permission_id")
            .where("ug.user_id", user_id)
            .select("p.name");
        const perms = new Set(rows.map((r) => r.name));
        req.user.permissions = [...perms];
        if (!perms.has(permissionName)) {
            return reply.status(403).send({ error: "Forbidden" });
        }
    };
}
async function getActorContext(actor_user_id) {
    // find roles
    const roles = await (0, db_2.default)("tb_user_group as ug")
        .join("tb_group as g", "ug.group_id", "g.group_id")
        .where("ug.user_id", actor_user_id)
        .select("g.name");
    const roleSet = new Set(roles.map((r) => r.name));
    const isSystemAdmin = roleSet.has("system_admin");
    const isFacultyAdmin = roleSet.has("faculty_admin");
    if (!isSystemAdmin && !isFacultyAdmin)
        throw new Error("Forbidden");
    // if faculty_admin -> find their department
    let actorDept = null;
    if (!isSystemAdmin) {
        const fac = await (0, db_2.default)("tb_faculty").where({ user_id: actor_user_id }).first();
        actorDept = fac?.department_id ?? null;
        if (!actorDept)
            throw new Error("Faculty admin department not found");
    }
    return { isSystemAdmin, actorDept };
}
//# sourceMappingURL=auth.middleware.js.map