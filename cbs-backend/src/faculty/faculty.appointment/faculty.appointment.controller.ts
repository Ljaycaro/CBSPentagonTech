import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./faculty.appointment.service";

export async function listPendingAppointments(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listPendingAppointments(actor.user_id, req.query as any);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function listUpcomingAppointments(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listUpcomingAppointments(actor.user_id, req.query as any);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function listAppointmentHistory(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listAppointmentHistory(actor.user_id, req.query as any);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function getCalendarAppointments(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.getCalendarAppointments(actor.user_id, req.query as any);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function getAppointmentDetail(
  req: FastifyRequest<{ Params: { appointment_id: string } }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.getAppointmentDetail(actor.user_id, req.params.appointment_id);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function reviewAppointment(
  req: FastifyRequest<{
    Params: { appointment_id: string };
    Body: { action?: string; status?: string; notes?: string | null };
  }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.reviewAppointment(actor.user_id, req.params.appointment_id, req.body);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function updateAppointmentPriority(
  req: FastifyRequest<{
    Params: { appointment_id: string };
    Body: { priority?: string };
  }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.updateAppointmentPriority(actor.user_id, req.params.appointment_id, req.body);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}
