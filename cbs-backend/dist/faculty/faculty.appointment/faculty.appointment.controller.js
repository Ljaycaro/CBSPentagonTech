import * as S from "./faculty.appointment.service";
export async function listPendingAppointments(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listPendingAppointments(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function listUpcomingAppointments(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listUpcomingAppointments(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function listAppointmentHistory(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listAppointmentHistory(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function getCalendarAppointments(req, reply) {
    try {
        const actor = req.user;
        const result = await S.getCalendarAppointments(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function getAppointmentDetail(req, reply) {
    try {
        const actor = req.user;
        const result = await S.getAppointmentDetail(actor.user_id, req.params.appointment_id);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function reviewAppointment(req, reply) {
    try {
        const actor = req.user;
        const result = await S.reviewAppointment(actor.user_id, req.params.appointment_id, req.body);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function updateAppointmentPriority(req, reply) {
    try {
        const actor = req.user;
        const result = await S.updateAppointmentPriority(actor.user_id, req.params.appointment_id, req.body);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
//# sourceMappingURL=faculty.appointment.controller.js.map