import { FastifyInstance } from "fastify";
import { SysAdminController } from "../controller/sysadmin.controller";

export const sysAdminRoutes = async (fastify : FastifyInstance, options : any) => {
    fastify.get('/', SysAdminController.loginPage);
}