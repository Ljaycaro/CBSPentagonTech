"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listStudents = listStudents;
exports.studentOverview = studentOverview;
const db_1 = __importDefault(require("../../db"));
function parsePage(q) {
    const page = Math.max(1, parseInt(q?.page ?? "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(q?.limit ?? "20", 10)));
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
async function listStudents(actor, q) {
    const { page, limit, offset } = parsePage(q);
    const search = String(q?.search ?? "").trim();
    const sort = String(q?.sort ?? "latest").toLowerCase(); // az, za, latest, oldest
    const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(actor.user_id);
    const base = (0, db_1.default)("tb_student as s")
        .join("tb_user as u", "s.user_id", "u.user_id")
        .join("tb_course as c", "s.course_id", "c.course_id")
        .join("tb_department as d", "c.department_id", "d.department_id")
        .select("s.student_id", "u.user_id", "u.school_id", "u.first_name", "u.last_name", "u.email", "u.profile_photo_url", "c.name as course_name", "c.abbreviation as course_abbrev", "s.year_level", "d.name as department_name", "d.abbreviation as department_abbrev", "u.created_at");
    // Scope: faculty_admin only sees students in their department
    if (isFacultyAdmin && !isSystemAdmin) {
        base.where("d.department_id", actorDept);
    }
    if (search) {
        base.andWhere((qb) => {
            qb.where("u.first_name", "like", `%${search}%`)
                .orWhere("u.last_name", "like", `%${search}%`)
                .orWhere("u.email", "like", `%${search}%`)
                .orWhere("u.school_id", "like", `%${search}%`)
                .orWhere("c.name", "like", `%${search}%`)
                .orWhere("c.abbreviation", "like", `%${search}%`);
        });
    }
    // Sorting
    if (sort === "az")
        base.orderBy("u.last_name", "asc").orderBy("u.first_name", "asc");
    else if (sort === "za")
        base.orderBy("u.last_name", "desc").orderBy("u.first_name", "desc");
    else if (sort === "oldest")
        base.orderBy("u.created_at", "asc");
    else
        base.orderBy("u.created_at", "desc"); // latest default
    // total count (clone query)
    const countQ = base.clone().clearSelect().clearOrder().count({ total: "*" }).first();
    const dataQ = base.clone().limit(limit).offset(offset);
    const [countRow, data] = await Promise.all([countQ, dataQ]);
    return {
        page,
        limit,
        total: Number(countRow?.total ?? 0),
        data,
    };
}
// export async function countStudents(){
//   const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(actor.user_id);
//   const base = db("tb_student as s")
//     .join("tb_user as u", "s.user_id", "u.user_id")
//     .join("tb_course as c", "s.course_id", "c.course_id")
//     .join("tb_department as d", "c.department_id", "d.department_id")
//     .select(
//       "s.student_id",
//       "u.user_id",
//       "u.school_id",
//       "u.first_name",
//       "u.last_name",
//       "u.email",
//       "u.profile_photo_url",
//       "c.name as course_name",
//       "c.abbreviation as course_abbrev",
//       "s.year_level",
//       "d.name as department_name",
//       "d.abbreviation as department_abbrev",
//       "u.created_at"
//     );
//   // Scope: faculty_admin only sees students in their department
//   if (isFacultyAdmin && !isSystemAdmin) {
//     base.where("d.department_id", actorDept as string);
//   }
//   base.count();
// }
async function studentOverview(actor, student_id, month) {
    const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(actor.user_id);
    // Student profile + joins
    const student = await (0, db_1.default)("tb_student as s")
        .join("tb_user as u", "s.user_id", "u.user_id")
        .join("tb_course as c", "s.course_id", "c.course_id")
        .join("tb_department as d", "c.department_id", "d.department_id")
        .where("s.student_id", student_id)
        .select("s.student_id", "u.user_id", "u.school_id", "u.username", "u.first_name", "u.last_name", "u.email", "u.profile_photo_url", "s.year_level", "c.course_id", "c.name as course_name", "c.abbreviation as course_abbrev", "d.department_id", "d.name as department_name", "d.abbreviation as department_abbrev")
        .first();
    if (!student)
        throw new Error("Student not found");
    // Scope: faculty_admin cannot open student outside their department
    if (isFacultyAdmin && !isSystemAdmin) {
        if (student.department_id !== actorDept)
            throw new Error("Forbidden");
    }
    // Attributes (gender, age, contact, etc.)
    const attrs = await (0, db_1.default)("tb_user_attribute")
        .where({ user_id: student.user_id })
        .select("attribute_key", "attribute_value");
    const attributes = {};
    for (const a of attrs)
        attributes[a.attribute_key] = a.attribute_value;
    // Bookings for that student (optionally filter by month)
    const bookingsQ = (0, db_1.default)("tb_appointment as a")
        .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
        .join("tb_user as fu", "f.user_id", "fu.user_id")
        .where("a.student_id", student_id)
        .select("a.appointment_id", "a.date", "a.time_start", "a.time_end", "a.status", "a.priority", "a.topic", "fu.first_name as faculty_first_name", "fu.last_name as faculty_last_name")
        .orderBy("a.date", "desc")
        .orderBy("a.time_start", "desc")
        .limit(200);
    if (month) {
        // month = "YYYY-MM"
        bookingsQ.andWhereRaw("DATE_FORMAT(a.date, '%Y-%m') = ?", [month]);
    }
    const bookings = await bookingsQ;
    return {
        student,
        attributes,
        bookings,
    };
}
//# sourceMappingURL=admin.student.service.js.map