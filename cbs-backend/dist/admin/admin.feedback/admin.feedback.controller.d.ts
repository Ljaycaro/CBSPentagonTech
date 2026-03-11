import { FastifyReply, FastifyRequest } from "fastify";
export declare function listFeedbacks(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function setFeedbackVisibility(req: FastifyRequest<{
    Params: {
        feedback_id: string;
    };
    Body: {
        is_visible: boolean;
    };
}>, reply: FastifyReply): Promise<never>;
//# sourceMappingURL=admin.feedback.controller.d.ts.map