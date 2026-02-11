import { FastifyReply, FastifyRequest } from "fastify";
import * as AuthService from "./auth.service";
import { LoginDTO, RegisterDTO } from "./auth.type";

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

export async function register(
  req: FastifyRequest<{ Body: RegisterDTO }>,
  reply: FastifyReply
) {
  try {
    const result = await AuthService.register(req.body);
    return reply.status(201).send(result);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}
