import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./admin.student.service";
import { sendError } from "../../utils/http-error";

export async function listStudents(req: FastifyRequest, reply: FastifyReply) {
  try {
    const user = (req as any).user;
    const result = await S.listStudents(user, req.query as any);
    return reply.send(result);
  } catch (err) {
    return sendError(reply, err);
  }
}

export async function studentOverview(
  req: FastifyRequest<{ Params: { student_id: string }; Querystring: { month?: string } }>,
  reply: FastifyReply
) {
  try {
    const user = (req as any).user;
    const result = await S.studentOverview(user, req.params.student_id, req.query.month);
    return reply.send(result);
  } catch (err) {
    return sendError(reply, err);
  }
}

// export async function countStudents(req: FastifyRequest, reply: FastifyReply) {
//   try {
//     const user = (req as any).user;
//     const result = await S.countStudents(user, req.query as any);
//     return reply.send(result);
//   } catch (e: any) {
//     return reply.status(400).send({ error: e.message });
//   }
// }
