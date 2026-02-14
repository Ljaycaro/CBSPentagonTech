import { FastifyReply, FastifyRequest } from "fastify";
import * as AuthService from "./auth.service";
import { LoginDTO } from "./auth.type";

export async function login(
  req: FastifyRequest<{ Body: LoginDTO }>,
  reply: FastifyReply
) {
  try {
    const result = await AuthService.login(req.body);
    return reply.send(result);
  } catch (err: any) {
    return reply.status(401).send({ error: err.message });
  }
}
// POST /auth/provision (ADMIN ONLY)
export async function registerUser(
  req: FastifyRequest<{ Body: {school_id: string, first_name: string, last_name: string, email: string, } }>,
  reply: FastifyReply
) {
  try {
    const result = await AuthService.registerUser(req.body);
    return reply.status(201).send(result);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

export async function changePassword(
  req: FastifyRequest<{ Body: { old_password: string,  new_password: string }}>,
  reply: FastifyReply
){
  try {
    const user_id = (req as any).user?.user_id as string;
    if(!user_id) return reply.status(401).send({ error: "Unauthorized" });
  
    const result = await AuthService.ChangePassword({
      user_id,
      old_password: req.body.old_password,
      new_password: req.body.new_password
    });
    return reply.send({ success: true });
  } catch (err: any) {  
    return reply.status(400).send({ error: err.message });
    }
  }


  
export async function logout(req: FastifyRequest, reply: FastifyReply) {
  try {
    const token = (req as any).auth?.token as string;
    if (!token) return reply.status(401).send({ error: "Unauthorized" });

    const result = await AuthService.logout(token);
    return reply.send(result);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

export async function logoutAll(req: FastifyRequest, reply: FastifyReply) {
  try {
    const user_id = (req as any).user?.user_id as string;
    if (!user_id) return reply.status(401).send({ error: "Unauthorized" });

    const result = await AuthService.logoutAll(user_id);
    return reply.send(result);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}