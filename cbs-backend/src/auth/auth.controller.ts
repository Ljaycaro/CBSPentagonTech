import { FastifyReply, FastifyRequest } from "fastify";
import * as AuthService from "./auth.service";
import { LoginDTO, RegisterStudentDTO, RegisterFacultyDTO, ForgotPasswordDTO, ResetPasswordDTO } from "./auth.type";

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

export async function registerStudent(
  req: FastifyRequest<{ Body: RegisterStudentDTO }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user?.user_id as string;
    const result = await AuthService.registerStudent(actor, req.body);
    return reply.status(201).send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function registerFaculty(
  req: FastifyRequest<{ Body: RegisterFacultyDTO }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user?.user_id as string;
    const result = await AuthService.registerFaculty(actor, req.body);
    return reply.status(201).send(result);
  } catch (e: any) {
    return reply.status(400).send({ error: e.message });
  }
}

export async function changePassword(
  req: FastifyRequest<{ Body: { old_password: string; new_password: string } }>,
  reply: FastifyReply
) {
  try {
    const user_id = (req as any).user?.user_id as string;
    if (!user_id) return reply.status(401).send({ error: "Unauthorized" });

    const result = await AuthService.changePassword({
      user_id,
      old_password: req.body.old_password,
      new_password: req.body.new_password,
    });

    return reply.send(result); // or { success: true }
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

export async function forgotPassword(
  req: FastifyRequest<{ Body: ForgotPasswordDTO }>,
  reply: FastifyReply
) {
  try {
    const result = await AuthService.forgotPassword(req.body);
    return reply.send(result);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

export async function resetForgottenPassword(
  req: FastifyRequest<{ Body: ResetPasswordDTO }>,
  reply: FastifyReply
) {
  try {
    const result = await AuthService.resetForgottenPassword(req.body);
    return reply.send(result);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

/**
 * This code is okay but can be exploited.
 * If someone else knows the token, they can log out the user without their consent.
 * We can directly logout the user that requested this action, without needing the token from the request header.
 */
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

export async function logoutSafe(req: FastifyRequest, reply: FastifyReply) {
  try {
    const {token} = (req as any).auth;

    if (!token) {
      return reply.status(401).send({ error: "You are trying to access a protected route without a valid token." });
    }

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

export async function getLoggedInUserInfo(
  req: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const user = (req as any).user;

    if (!user) {
      return reply.status(401).send({ error: "Unauthorized" });
    }

    return reply.send({
      user,
    });
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

/**
 * 
 * @param req 
 * @param reply 
 * @returns { user: { user_id, email, name }, role: "student" | "faculty" | "system_admin" | "faculty_admin" }
 */

export async function getUserType(
  req: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const user = (req as any).user;
    
    if (!user) {
      return reply.status(401).send({ error: "Unauthorized" });
    }

    const role = await AuthService.getUserType(user.user_id);

    return reply.send({
      user,
      role
    });
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

