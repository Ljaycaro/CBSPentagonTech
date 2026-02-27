import { FastifyReply, FastifyRequest } from "fastify";
import * as S from "./admin.dashboard.service"

export async function getDashboard(req: FastifyRequest, reply: FastifyReply){
    const actor_user_id = (req as any).user.user_id as string;
    const { month } = (req.query as any ) ?? {};

    const result = await S.getDashboard(actor_user_id, month ? String(month): undefined)
    return reply.send(result);
}
