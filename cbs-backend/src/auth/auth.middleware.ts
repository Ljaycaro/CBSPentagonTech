import type { FastifyReply, FastifyRequest } from "fastify";
import type { Knex } from "knex";
import db, { tb_auth_token, tb_user } from "../db";
import { forbidden } from "../utils/http-error";

export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return reply.status(401).send({ error: "Missing token" });

  const token = auth.slice("Bearer ".length).trim();

  const tokenRow = await tb_auth_token()
    .where({ token })
    .andWhere("expires_at", ">", new Date())
    .first();

  if (!tokenRow) return reply.status(401).send({ error: "Invalid/expired token" });

  const user = await tb_user()
    .select("user_id", "school_id", "username", "email", "must_change_password", "is_active")
    .where({ user_id: tokenRow.user_id })
    .first();

  if (!user) return reply.status(401).send({ error: "User not found" });
  // Deactivated accounts must not keep using tokens issued before deactivation.
  if (!user.is_active) return reply.status(401).send({ error: "User is deactivated" });

  const { is_active: _isActive, ...publicUser } = user;
  (req as any).auth = { token };
  (req as any).user = { ...publicUser, must_change_password: Boolean(user.must_change_password) };
}

export function requirePermission(permissionName: string) {
  return async (req: FastifyRequest, reply: FastifyReply) => {
    const user_id = (req as any).user?.user_id;
    if (!user_id) return reply.status(401).send({ error: "Unauthorized" });

    // join: user_group -> group_permission -> permission
    const rows = await db("tb_user_group as ug")
      .join("tb_group_permission as gp", "ug.group_id", "gp.group_id")
      .join("tb_permission as p", "gp.permission_id", "p.permission_id")
      .where("ug.user_id", user_id)
      .select("p.name");

    const perms = new Set(rows.map((r: any) => r.name));
    (req as any).user.permissions = [...perms];

    if (!perms.has(permissionName)) {
      return reply.status(403).send({ error: "Forbidden" });
    }
  };
}

export interface ActorContext {
  isSystemAdmin: boolean;
  isFacultyAdmin: boolean;
  /** Department a faculty_admin is restricted to; null for system admins. */
  actorDept: string | null;
}

/**
 * Resolves an admin's scope: system_admin sees everything,
 * faculty_admin is restricted to their own department.
 * Pass a transaction as `conn` to run inside it.
 */
export async function getActorContext(actor_user_id: string, conn: Knex = db): Promise<ActorContext> {
  const roles = await conn("tb_user_group as ug")
    .join("tb_group as g", "ug.group_id", "g.group_id")
    .where("ug.user_id", actor_user_id)
    .select("g.name");

  const roleSet = new Set(roles.map((r: any) => r.name));
  const isSystemAdmin = roleSet.has("system_admin");
  const isFacultyAdmin = roleSet.has("faculty_admin");

  if (!isSystemAdmin && !isFacultyAdmin) throw forbidden();

  let actorDept: string | null = null;
  if (!isSystemAdmin) {
    const fac = await conn("tb_faculty").where({ user_id: actor_user_id }).first();
    actorDept = fac?.department_id ?? null;
    if (!actorDept) throw forbidden("Faculty admin department not found");
  }

  return { isSystemAdmin, isFacultyAdmin, actorDept };
}

/** True when the actor is a faculty_admin limited to a department other than `department_id`. */
export function isOutsideScope(ctx: ActorContext, department_id: string | null | undefined) {
  return !ctx.isSystemAdmin && department_id !== ctx.actorDept;
}
