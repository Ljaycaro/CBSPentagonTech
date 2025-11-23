import { FastifyReply, FastifyRequest } from "fastify";

export const SysAdminController = {
    loginPage : (request : FastifyRequest, reply : FastifyReply) => {
        return {
            message : "Login Page"
        }
    }
}