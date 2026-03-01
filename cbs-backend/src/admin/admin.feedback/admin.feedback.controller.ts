import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./admin.feedback.service";

export async function listFeedbacks(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listFeedbacks(actor, req.query as any);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function setFeedbackVisibility(
  req: FastifyRequest<{ Params: { feedback_id: string }; Body: { is_visible: boolean } }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.setFeedbackVisibility(actor, req.params.feedback_id, req.body.is_visible);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}