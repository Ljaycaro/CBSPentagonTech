import { FastifyReply, FastifyRequest } from "fastify";
export declare function listFaculty(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function facultyOverview(req: FastifyRequest<{
    Params: {
        faculty_id: string;
    };
}>, reply: FastifyReply): Promise<never>;
export declare function removeFaculty(req: FastifyRequest<{
    Params: {
        faculty_id: string;
    };
    Body: {
        confirm?: boolean;
    };
}>, reply: FastifyReply): Promise<never>;
//# sourceMappingURL=admin.faculty.controller.d.ts.map