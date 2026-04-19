import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./student.faculty.service";

export async function listFaculties(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.listFaculties(actor.user_id, req.query as any);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function getFacultyDetail(
  req: FastifyRequest<{ Params: { faculty_id: string } }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.getFacultyDetail(actor.user_id, req.params.faculty_id);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function getFacultyAvailability(
  req: FastifyRequest<{ Params: { faculty_id: string } }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.getFacultyAvailability(actor.user_id, req.params.faculty_id, req.query as any);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}
