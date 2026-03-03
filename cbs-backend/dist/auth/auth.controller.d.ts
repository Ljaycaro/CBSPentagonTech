import { FastifyReply, FastifyRequest } from "fastify";
import { LoginDTO, RegisterStudentDTO, RegisterFacultyDTO, ForgotPasswordDTO, ResetPasswordDTO } from "./auth.type";
export declare function login(req: FastifyRequest<{
    Body: LoginDTO;
}>, reply: FastifyReply): Promise<never>;
export declare function regiterStudent(req: FastifyRequest<{
    Body: RegisterStudentDTO;
}>, reply: FastifyReply): Promise<never>;
export declare function registerFaculty(req: FastifyRequest<{
    Body: RegisterFacultyDTO;
}>, reply: FastifyReply): Promise<never>;
export declare function changePassword(req: FastifyRequest<{
    Body: {
        old_password: string;
        new_password: string;
    };
}>, reply: FastifyReply): Promise<never>;
export declare function forgotPassword(req: FastifyRequest<{
    Body: ForgotPasswordDTO;
}>, reply: FastifyReply): Promise<never>;
export declare function resetForgottenPassword(req: FastifyRequest<{
    Body: ResetPasswordDTO;
}>, reply: FastifyReply): Promise<never>;
/**
 * This code is okay but can be exploited.
 * If someone else knows the token, they can log out the user without their consent.
 * We can directly logout the user that requested this action, without needing the token from the request header.
 */
export declare function logout(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function logoutSafe(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function logoutAll(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function getLoggedInUserInfo(req: FastifyRequest, reply: FastifyReply): Promise<never>;
//# sourceMappingURL=auth.controller.d.ts.map