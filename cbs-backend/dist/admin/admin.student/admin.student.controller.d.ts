import { FastifyReply, FastifyRequest } from "fastify";
export declare function listStudents(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function studentOverview(req: FastifyRequest<{
    Params: {
        student_id: string;
    };
    Querystring: {
        month?: string;
    };
}>, reply: FastifyReply): Promise<never>;
//# sourceMappingURL=admin.student.controller.d.ts.map