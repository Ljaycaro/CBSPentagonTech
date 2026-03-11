import * as S from "./admin.student.service";
export async function listStudents(req, reply) {
    try {
        const user = req.user;
        const result = await S.listStudents(user, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function studentOverview(req, reply) {
    try {
        const user = req.user;
        const result = await S.studentOverview(user, req.params.student_id, req.query.month);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
//# sourceMappingURL=admin.student.controller.js.map