import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./admin.booking.service";
import { sendError } from "../../utils/http-error";

export async function listBookings(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listBookings(actor, req.query as any);
    return reply.send(result);
  } catch (err) {
    return sendError(reply, err);
  }
}

export async function updateBookingStatus(
  req: FastifyRequest<{ Params: { appointment_id: string }; Body: { status: string; notes?: string | null } }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.updateBookingStatus(actor, req.params.appointment_id, req.body);
    return reply.send(result);
  } catch (err) {
    return sendError(reply, err);
  }
}

export async function listPriorities(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listPriorities(actor, req.query as any);
    return reply.send(result);
  } catch (err) {
    return sendError(reply, err);
  }
}
