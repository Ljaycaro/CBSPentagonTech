import * as S from "./admin.feedback.service";
export async function listFeedbacks(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listFeedbacks(actor, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function setFeedbackVisibility(req, reply) {
    try {
        const actor = req.user;
        const result = await S.setFeedbackVisibility(actor, req.params.feedback_id, req.body.is_visible);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
//# sourceMappingURL=admin.feedback.controller.js.map