import { FastifyReply, FastifyRequest } from "fastify";
import { tb_auth_token, tb_user } from "../db";

export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return reply.status(401).send({ error: "Missing token" });
  }

  const token = auth.slice("Bearer ".length).trim();

  // Find token record and ensure not expired
  const tokenRow = await tb_auth_token()
    .where({ token })
    .andWhere("expires_at", ">", new Date())
    .first();

  if (!tokenRow) {
    return reply.status(401).send({ error: "Invalid or expired token" });
  }

  // Load user (optional but useful)
  const user = await tb_user()
    .select("user_id", "username", "email", "must_change_password")
    .where({ user_id: tokenRow.user_id })
    .first();

  if (!user) {
    return reply.status(401).send({ error: "Invalid token user" });
  }

  // Attach to request for controllers
  (req as any).auth = { token };
  (req as any).user = user;

  return;
}
