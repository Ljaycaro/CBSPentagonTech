import * as S from "./faculty.feedback.service";
export async function createAppointmentFeedback(req, reply) {
    try {
        const actor = req.user;
        const result = await S.createAppointmentFeedback(actor.user_id, req.params.appointment_id, req.body);
        return reply.status(201).send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function listFacultyFeedbacks(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listFacultyFeedbacks(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function listReceivedFeedbacks(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listFacultyFeedbacks(actor.user_id, req.query, "received");
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function getFacultyFeedbackDetail(req, reply) {
    try {
        const actor = req.user;
        const result = await S.getFacultyFeedbackDetail(actor.user_id, req.params.feedback_id);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
//# sourceMappingURL=faculty.feedback.controller.js.map