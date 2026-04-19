import * as S from "./faculty.profile.service";
export async function getFacultyProfile(req, reply) {
    try {
        const actor = req.user;
        const result = await S.getFacultyProfile(actor.user_id);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
//# sourceMappingURL=faculty.profile.controller.js.map