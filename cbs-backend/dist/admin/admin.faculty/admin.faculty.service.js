"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listFaculty = listFaculty;
exports.getFacultyOverview = getFacultyOverview;
exports.removeFaculty = removeFaculty;
const db_1 = __importDefault(require("../../db"));
async function getActorContext(actor_user_id) {
    // find roles
    const roles = await (0, db_1.default)("tb_user_group as ug")
        .join("tb_group as g", "ug.group_id", "g.group_id")
        .where("ug.user_id", actor_user_id)
        .select("g.name");
    const roleSet = new Set(roles.map((r) => r.name));
    const isSystemAdmin = roleSet.has("system_admin");
    const isFacultyAdmin = roleSet.has("faculty_admin");
    if (!isSystemAdmin && !isFacultyAdmin)
        throw new Error("Forbidden");
    // if faculty_admin -> find their department
    let actorDept = null;
    if (!isSystemAdmin) {
        const fac = await (0, db_1.default)("tb_faculty").where({ user_id: actor_user_id }).first();
        actorDept = fac?.department_id ?? null;
        if (!actorDept)
            throw new Error("Faculty admin department not found");
    }
    return { isSystemAdmin, actorDept };
}
// A) List faculty for the admin faculty page
async function listFaculty(actor_user_id, opts) {
    const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);
    const q = (0, db_1.default)("tb_faculty as f")
        .join("tb_user as u", "f.user_id", "u.user_id")
        .join("tb_department as d", "f.department_id", "d.department_id")
        .select("f.faculty_id", "u.user_id", "u.school_id", "u.first_name", "u.last_name", "u.profile_photo_url", "u.email", "d.name as department_name", "d.abbreviation as department_abbrev");
    // scope by department for faculty_admin
    if (!isSystemAdmin)
        q.where("f.department_id", actorDept);
    // search
    const s = opts.search.trim();
    if (s) {
        q.andWhere((b) => {
            b.where("u.first_name", "like", `%${s}%`)
                .orWhere("u.last_name", "like", `%${s}%`)
                .orWhere("u.email", "like", `%${s}%`)
                .orWhere("u.school_id", "like", `%${s}%`);
        });
    }
    const offset = (opts.page - 1) * opts.limit;
    const rows = await q.limit(opts.limit).offset(offset);
    const countQ = await q.clone().clearSelect().clearOrder().count({ total: "*" }).first();
    return { page: opts.page, limit: opts.limit, data: rows, total: countQ?.total ?? 0 };
}
// Overview endpoint: profile + attributes + bookings
async function getFacultyOverview(actor_user_id, faculty_id, month) {
    const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);
    // 1) load faculty profile
    const faculty = await (0, db_1.default)("tb_faculty as f")
        .join("tb_user as u", "f.user_id", "u.user_id")
        .join("tb_department as d", "f.department_id", "d.department_id")
        .where("f.faculty_id", faculty_id)
        .select("f.faculty_id", "f.department_id", "u.user_id", "u.school_id", "u.username", "u.first_name", "u.last_name", "u.email", "u.profile_photo_url", "d.name as department_name", "d.abbreviation as department_abbr")
        .first();
    if (!faculty)
        throw new Error("Faculty not found");
    // scope check (faculty_admin only sees their department)
    if (!isSystemAdmin && faculty.department_id !== actorDept)
        throw new Error("Forbidden");
    //  load user attributes (gender/age/contact/expertise)
    const attrs = await (0, db_1.default)("tb_user_attribute")
        .where({ user_id: faculty.user_id })
        .select("attribute_key", "attribute_value");
    // convert to object: { gender: "...", age: "...", ... }
    const attributes = {};
    for (const a of attrs)
        attributes[a.attribute_key] = a.attribute_value;
    // load bookings (appointments)
    const bookingsQ = (0, db_1.default)("tb_appointment as a")
        .join("tb_student as s", "a.student_id", "s.student_id")
        .join("tb_user as su", "s.user_id", "su.user_id")
        .where("a.faculty_id", faculty_id)
        .select("a.appointment_id", "a.date", "a.time_start", "a.time_end", "a.status", "a.priority", "a.topic", "su.first_name as student_first_name", "su.last_name as student_last_name", "su.school_id as student_school_id")
        .orderBy([{ column: "a.date", order: "desc" }, { column: "a.time_start", order: "desc" }]);
    if (month) {
        bookingsQ.andWhereRaw("DATE_FORMAT(a.date, '%Y-%m') = ?", [month]);
    }
    const bookings = await bookingsQ;
    // stats (ex: total students catered)
    const studentsRow = await (0, db_1.default)("tb_appointment")
        .where({ faculty_id })
        .countDistinct("student_id as count")
        .first();
    return {
        faculty,
        attributes, // gender/age/contact_number/subject_expertise
        stats: { total_students_catered: Number(studentsRow?.count ?? 0) },
        bookings,
    };
}
async function removeFaculty(actor_user_id, faculty_id) {
    const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);
    const faculty = await (0, db_1.default)("tb_faculty as f")
        .join("tb_user as u", "f.user_id", "u.user_id")
        .where("f.faculty_id", faculty_id)
        .first();
    if (faculty.user_id === actor_user_id)
        throw new Error("Cannot remove self");
    if (!faculty)
        throw new Error("Faculty not found");
    if (!isSystemAdmin && faculty.department_id !== actorDept)
        throw new Error("Forbidden");
    return db_1.default.transaction(async (trx) => {
        //deactivate
        await trx("tb_user")
            .where({ user_id: faculty.user_id })
            .update({ is_active: false,
            deactivated_at: new Date(),
            updated_at: new Date()
        });
        // revoke tokens
        await trx("tb_auth_token").where({ user_id: faculty.user_id }).delete();
        return { success: true, faculty_id, action: "deactivated" };
    });
}
//# sourceMappingURL=admin.faculty.service.js.map