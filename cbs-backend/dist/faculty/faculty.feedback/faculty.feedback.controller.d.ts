import { FastifyReply, FastifyRequest } from "fastify";
export declare function createAppointmentFeedback(req: FastifyRequest<{
    Params: {
        appointment_id: string;
    };
    Body: {
        feedback_text?: string;
        confirm?: boolean;
    };
}>, reply: FastifyReply): Promise<never>;
export declare function listFacultyFeedbacks(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function listReceivedFeedbacks(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function getFacultyFeedbackDetail(req: FastifyRequest<{
    Params: {
        feedback_id: string;
    };
}>, reply: FastifyReply): Promise<never>;
//# sourceMappingURL=faculty.feedback.controller.d.ts.map