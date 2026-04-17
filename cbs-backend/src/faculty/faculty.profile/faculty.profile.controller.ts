import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./faculty.profile.service";

export async function getFacultyProfile(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.getFacultyProfile(actor.user_id);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}
