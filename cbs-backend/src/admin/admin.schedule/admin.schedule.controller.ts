import type { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./admin.schedule.service";
import { sendError } from "../../utils/http-error";

export async function previewSchedule(req: FastifyRequest<{ Body: S.PreviewBody }>, reply: FastifyReply) {
  try {
    return reply.send(await S.previewSchedule((req as any).user.user_id as string, req.body));
  } catch (err) {
    return sendError(reply, err);
  }
}
