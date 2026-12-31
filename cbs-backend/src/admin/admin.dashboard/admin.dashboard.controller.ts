import type { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./admin.dashboard.service";
import { sendError } from "../../utils/http-error";

export async function getDashboard(
  req: FastifyRequest<{ Querystring: { month?: string } }>,
  reply: FastifyReply
) {
  try {
    const actor_user_id = (req as any).user.user_id as string;
    const result = await S.getDashboard(actor_user_id, req.query?.month);
    return reply.send(result);
  } catch (err) {
    return sendError(reply, err);
  }
}

export async function getAnalytics(
  req: FastifyRequest<{ Querystring: { start_date?: string; end_date?: string } }>,
  reply: FastifyReply
) {
  try {
    const actor_user_id = (req as any).user.user_id as string;
    return reply.send(await S.getAnalytics(actor_user_id, req.query));
  } catch (err) {
    return sendError(reply, err);
  }
}
