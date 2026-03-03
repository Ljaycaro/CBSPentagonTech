import { FastifyReply, FastifyRequest } from "fastify";
export declare function requireAuth(req: FastifyRequest, reply: FastifyReply): Promise<undefined>;
export declare function requirePermission(permissionName: string): (req: FastifyRequest, reply: FastifyReply) => Promise<undefined>;
export declare function getActorContext(actor_user_id: string): Promise<{
    isSystemAdmin: boolean;
    actorDept: string | null;
}>;
//# sourceMappingURL=auth.middleware.d.ts.map