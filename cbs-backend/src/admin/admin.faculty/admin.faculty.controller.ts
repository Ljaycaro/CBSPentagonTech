import type { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./admin.faculty.service";
import { parsePage } from "../../utils/pagination";
import { sendError } from "../../utils/http-error";

export async function listFaculty(
  req: FastifyRequest<{ Querystring: { search?: string; page?: string; limit?: string } }>,
  reply: FastifyReply
) {
  try {
    const actor_user_id = (req as any).user.user_id as string;
    const { page, limit } = parsePage(req.query);

    const result = await S.listFaculty(actor_user_id, {
      search: String(req.query?.search ?? ""),
      page,
      limit,
    });

    return reply.send(result);
  } catch (err) {
    return sendError(reply, err);
  }
}

export async function facultyOverview(
  req: FastifyRequest<{ Params: { faculty_id: string }; Querystring: { month?: string } }>,
  reply: FastifyReply
) {
  try {
    const actor_user_id = (req as any).user.user_id as string;
    const result = await S.getFacultyOverview(actor_user_id, req.params.faculty_id, req.query?.month);
    return reply.send(result);
  } catch (err) {
    return sendError(reply, err);
  }
}

export async function removeFaculty(
  req: FastifyRequest<{ Params: { faculty_id: string }; Body: { confirm?: boolean } }>,
  reply: FastifyReply
) {
  try {
    const actor_user_id = (req as any).user.user_id as string;

    if (req.body?.confirm !== true) {
      return reply.status(400).send({ error: "Confirmation required to remove faculty" });
    }

    const result = await S.removeFaculty(actor_user_id, req.params.faculty_id);
    return reply.send({ result });
  } catch (err) {
    return sendError(reply, err);
  }
}

export async function listDepartments(req: FastifyRequest, reply: FastifyReply) {
  try {
    return reply.send(await S.listDepartments((req as any).user.user_id as string));
  } catch (err) {
    return sendError(reply, err);
  }
}
