import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./student.profile.service";

export async function getStudentProfile(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    const result = await S.getStudentProfile(actor.user_id);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function updateStudentProfile(
  req: FastifyRequest<{
    Body: {
      first_name?: string;
      last_name?: string;
      email?: string;
      profile_photo_url?: string | null;
      contact_number?: string | null;
      gender?: string | null;
      age?: string | null;
    };
  }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const result = await S.updateStudentProfile(actor.user_id, req.body);
    return reply.send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}
