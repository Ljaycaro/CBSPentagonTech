import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./student.feedback.service";

export async function createAppointmentFeedback(
  req: FastifyRequest<{
    Params: { appointment_id: string };
    Body: { feedback_text?: string; confirm?: boolean };
  }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.createAppointmentFeedback(actor.user_id, req.params.appointment_id, req.body);
    return reply.status(201).send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function listStudentFeedbacks(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listStudentFeedbacks(actor.user_id, req.query as any);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function listReceivedFeedbacks(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listStudentFeedbacks(actor.user_id, req.query as any, "received");
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function getStudentFeedbackDetail(
  req: FastifyRequest<{ Params: { feedback_id: string } }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.getStudentFeedbackDetail(actor.user_id, req.params.feedback_id);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}
