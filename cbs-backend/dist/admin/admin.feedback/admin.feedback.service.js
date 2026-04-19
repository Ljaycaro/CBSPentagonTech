"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listFeedbacks = listFeedbacks;
exports.setFeedbackVisibility = setFeedbackVisibility;
const db_1 = __importDefault(require("../../db"));
function parsePage(q) {
    const page = Math.max(1, parseInt(q?.page ?? "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(q?.limit ?? "12", 10))); // cards per page
    return { page, limit, offset: (page - 1) * limit };
}
async function getActorScope(user_id) {
    const roles = await (0, db_1.default)("tb_user_group as ug")
        .join("tb_group as g", "ug.group_id", "g.group_id")
        .where("ug.user_id", user_id)
        .select("g.name");
    const roleSet = new Set(roles.map((r) => r.name));
    const isSystemAdmin = roleSet.has("system_admin");
    const isFacultyAdmin = roleSet.has("faculty_admin");
    if (!isSystemAdmin && !isFacultyAdmin)
        throw new Error("Forbidden");
    let actorDept = null;
    if (!isSystemAdmin && isFacultyAdmin) {
        const actorFaculty = await (0, db_1.default)("tb_faculty").where({ user_id }).first();
        if (!actorFaculty)
            throw new Error("Faculty profile not found for faculty admin");
        actorDept = actorFaculty.department_id;
    }
    return { isSystemAdmin, isFacultyAdmin, actorDept };
}
function dateRangeWhere(qb, range) {
    // Uses MySQL date arithmetic
    // - today: DATE(date_given) = CURDATE()
    // - week: last 7 days including today
    // - month: last 30 days including today
    if (range === "today") {
        qb.andWhereRaw("DATE(f.date_given) = CURDATE()");
    }
    else if (range === "week") {
        qb.andWhereRaw("f.date_given >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
    }
    else if (range === "month") {
        qb.andWhereRaw("f.date_given >= DATE_SUB(NOW(), INTERVAL 30 DAY)");
    }
}
async function listFeedbacks(actor, q) {
    const { page, limit, offset } = parsePage(q);
    const search = String(q?.search ?? "").trim();
    const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(actor.user_id);
    const base = (0, db_1.default)("tb_feedback as f")
        .join("tb_appointment as a", "f.appointment_id", "a.appointment_id")
        // Student side (Required)
        .join("tb_student as s", "a.student_id", "s.student_id")
        .join("tb_user as su", "s.user_id", "su.user_id")
        .join("tb_course as c", "s.course_id", "c.course_id")
        .join("tb_department as d", "c.department_id", "d.department_id")
        // Faculty side (Changed to leftJoin to prevent filtering out unassigned feedback)
        .leftJoin("tb_faculty as fac", "a.faculty_id", "fac.faculty_id")
        .leftJoin("tb_user as fu", "fac.user_id", "fu.user_id")
        .select("f.feedback_id", "f.feedback_text", "f.date_given", "a.appointment_id", "a.status as appointment_status", "a.date as appointment_date", "a.time_start", "a.time_end", "a.priority", "s.student_id", "su.user_id as student_user_id", "su.first_name as student_first_name", "su.last_name as student_last_name", "su.profile_photo_url as student_photo", "c.course_id", "c.name as course_name", "c.abbreviation as course_abbrev", "s.year_level", "d.department_id", "d.name as department_name", "d.abbreviation as department_abbrev", "fac.faculty_id", "fu.first_name as faculty_first_name", "fu.last_name as faculty_last_name");
    // Dynamic column check
    const hasVisible = await db_1.default.schema.hasColumn("tb_feedback", "is_visible");
    if (hasVisible) {
        base.select("f.is_visible");
    }
    // Row-level Security: Filter by Dept if Faculty Admin
    if (isFacultyAdmin && !isSystemAdmin) {
        base.where("d.department_id", actorDept);
    }
    // Search filter (keeps backend performant)
    if (search) {
        base.andWhere((qb) => {
            qb.where("su.first_name", "like", `%${search}%`)
                .orWhere("su.last_name", "like", `%${search}%`)
                .orWhere("c.name", "like", `%${search}%`)
                .orWhere("c.abbreviation", "like", `%${search}%`);
        });
    }
    // Sorting
    base.orderBy("f.date_given", "desc").orderBy("f.feedback_id", "desc");
    const countQ = base.clone().clearSelect().clearOrder().count({ total: "*" }).first();
    const dataQ = base.clone().limit(limit).offset(offset);
    const [countRow, data] = await Promise.all([countQ, dataQ]);
    return {
        page,
        limit,
        total: Number(countRow?.total ?? 0),
        data: data,
    };
}
// Optional: requires tb_feedback.is_visible column
async function setFeedbackVisibility(actor, feedback_id, is_visible) {
    const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(actor.user_id);
    const hasVisible = await db_1.default.schema.hasColumn("tb_feedback", "is_visible");
    if (!hasVisible) {
        throw new Error("Feedback visibility is not supported yet (tb_feedback.is_visible missing).");
    }
    if (isFacultyAdmin && !isSystemAdmin) {
        const row = await (0, db_1.default)("tb_feedback as f")
            .join("tb_appointment as a", "f.appointment_id", "a.appointment_id")
            .join("tb_student as s", "a.student_id", "s.student_id")
            .join("tb_course as c", "s.course_id", "c.course_id")
            .join("tb_department as d", "c.department_id", "d.department_id")
            .where("f.feedback_id", feedback_id)
            .select("d.department_id")
            .first();
        if (!row)
            throw new Error("Feedback not found");
        if (row.department_id !== actorDept)
            throw new Error("Forbidden");
    }
    await (0, db_1.default)("tb_feedback")
        .where({ feedback_id })
        .update({ is_visible, updated_at: new Date() });
    return { success: true, feedback_id, is_visible };
}
//# sourceMappingURL=admin.feedback.service.js.map