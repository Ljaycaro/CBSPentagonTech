import * as S from "./admin.dashboard.service";
export async function getDashboard(req, reply) {
    const actor_user_id = req.user.user_id;
    const { month } = req.query ?? {};
    const result = await S.getDashboard(actor_user_id, month ? String(month) : undefined);
    return reply.send(result);
}
//# sourceMappingURL=admin.dashboard.controller.js.map