import { FastifyReply, FastifyRequest } from "fastify";
export declare function listBookings(req: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function updateBookingStatus(req: FastifyRequest<{
    Params: {
        appointment_id: string;
    };
    Body: {
        status: string;
        notes?: string | null;
    };
}>, reply: FastifyReply): Promise<never>;
//# sourceMappingURL=admin.booking.controller.d.ts.map