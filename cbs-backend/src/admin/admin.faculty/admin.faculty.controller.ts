import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./admin.faculty.service";

export async function listFaculty(req: FastifyRequest, reply: FastifyReply) {
  const actor_user_id = (req as any).user.user_id as string;

  const { search = "", page = "1", limit = "20", total = 0 } = (req.query as any) ?? {};

  const result = await S.listFaculty(actor_user_id, {
    search: String(search),
    page: Math.max(1, parseInt(page, 10) || 1),
    limit: Math.min(100, Math.max(1, parseInt(limit, 10) || 20)),
    total : Math.max(0, total)
  });

  return reply.send(result);
}

export async function facultyOverview(
  req: FastifyRequest<{ Params: { faculty_id: string } }>,
  reply: FastifyReply
) {
  const actor_user_id = (req as any).user.user_id as string;
  const faculty_id = req.params.faculty_id;

  const { month } = (req.query as any) ?? {};

  const result = await S.getFacultyOverview(
    actor_user_id,
    faculty_id,
    month ? String(month) : undefined
  );

  return reply.send(result);
}

export async function removeFaculty(
  req: FastifyRequest<{Params: { faculty_id: string }; Body: {confirm? : boolean;}}>,
  reply: FastifyReply){
    const actor_user_id = (req as any).user.user_id as string;
    const { faculty_id } = req.params;

   const confirm = Boolean((req.body as any)?.confirm); 
    if (!confirm) {
      return reply.status(400).send({ error: "Confirmation required to remove faculty" });
    }

    const result =await S.removeFaculty(actor_user_id, faculty_id);

    return reply.send({result});
  }
