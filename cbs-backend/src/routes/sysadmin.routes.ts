import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { SysAdminController } from "../controller/sysadmin.controller";

export const sysAdminRoutes = (fastify : FastifyInstance, options : FastifyPluginOptions) => {
    fastify.get('/login', SysAdminController.loginPage);
    fastify.post('/signup', SysAdminController.signUp);
    fastify.post('/login', SysAdminController.login);


    //must be protected by middleware
    fastify.post('/getuser', SysAdminController.getUser)
    
}