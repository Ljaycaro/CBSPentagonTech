import { FastifyReply, FastifyRequest } from "fastify";
export declare function listPendingAppointments(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function listUpcomingAppointments(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function getCalendarAppointments(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function getAppointmentDetail(req: FastifyRequest<{
    Params: {
        appointment_id: string;
    };
}>, reply: FastifyReply): Promise<never>;
export declare function reviewAppointment(req: FastifyRequest<{
    Params: {
        appointment_id: string;
    };
    Body: {
        action?: string;
        status?: string;
        notes?: string | null;
    };
}>, reply: FastifyReply): Promise<never>;
//# sourceMappingURL=faculty.appointment.controller.d.ts.map