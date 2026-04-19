import * as S from "./admin.booking.service";
export async function listBookings(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listBookings(actor, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function updateBookingStatus(req, reply) {
    try {
        const actor = req.user;
        const result = await S.updateBookingStatus(actor, req.params.appointment_id, req.body);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
//# sourceMappingURL=admin.booking.controller.js.map