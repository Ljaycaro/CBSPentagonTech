import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./student.appointment.service";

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

export async function listAllAppointmentsByDate(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const date : string = (req as any).params.date as string;
    const result = await S.listAllAppointmentsByDate(actor.user_id, date);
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

export async function bookAppointment(
  req: FastifyRequest<{
    Body: {
      faculty_id?: string;
      date?: string;
      time_start?: string;
      time_end?: string;
      topic?: string;
      reason?: string;
    };
  }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.bookAppointment(actor.user_id, req.body);
    return reply.status(201).send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}
