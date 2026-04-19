"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listBookings = listBookings;
exports.updateBookingStatus = updateBookingStatus;
const db_1 = __importDefault(require("../../db"));
function parsePage(q) {
    const page = Math.max(1, parseInt(q?.page ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(q?.limit ?? "20", 10)));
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
const ALLOWED_STATUS = new Set(["pending", "confirmed", "cancelled", "rescheduled", "completed", "finished", "in_progress"]);
async function listBookings(actor, q) {
    const { page, limit, offset } = parsePage(q);
    const search = String(q?.search ?? "").trim();
    const status = q?.status ? String(q.status).trim().toLowerCase() : "";
    const priority = q?.priority ? String(q.priority).trim().toLowerCase() : ""; // low|medium|high (supports legacy urgent|normal)
    const sort = String(q?.sort ?? "latest").toLowerCase(); // az|za|latest|oldest
    const date = q?.date ? String(q.date).trim() : ""; // YYYY-MM-DD
    const month = q?.month ? String(q.month).trim() : ""; // YYYY-MM
    const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(actor.user_id);
    // Build base query (joins for names and dept scope)
    const base = (0, db_1.default)("tb_appointment as a")
        // student
        .join("tb_student as s", "a.student_id", "s.student_id")
        .join("tb_user as su", "s.user_id", "su.user_id")
        .join("tb_course as c", "s.course_id", "c.course_id")
        .join("tb_department as d", "c.department_id", "d.department_id")
        // faculty
        .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
        .join("tb_user as fu", "f.user_id", "fu.user_id")
        .select("a.appointment_id", "a.date", "a.time_start", "a.time_end", "a.status", "a.priority", "a.topic", "s.student_id", "su.first_name as student_first_name", "su.last_name as student_last_name", "su.profile_photo_url as student_photo", "f.faculty_id", "fu.first_name as faculty_first_name", "fu.last_name as faculty_last_name", "fu.profile_photo_url as faculty_photo", "d.department_id", "d.name as department_name", "d.abbreviation as department_abbrev");
    // Scope: faculty_admin sees only their dept (via student department)
    if (isFacultyAdmin && !isSystemAdmin) {
        base.where("d.department_id", actorDept);
    }
    // Filters
    if (status) {
        if (!ALLOWED_STATUS.has(status))
            throw new Error("Invalid status filter");
        base.andWhere("a.status", status);
    }
    if (priority) {
        if (["low", "medium", "high"].includes(priority)) {
            base.andWhere("a.priority", priority);
        }
        else if (priority === "urgent") {
            base.andWhere("a.priority", "high");
        }
        else if (priority === "normal") {
            base.andWhere("a.priority", "medium");
        }
        else {
            throw new Error("Invalid priority filter (use low|medium|high)");
        }
    }
    if (date) {
        base.andWhere("a.date", date);
    }
    if (month) {
        // month = "YYYY-MM"
        base.andWhereRaw("DATE_FORMAT(a.date, '%Y-%m') = ?", [month]);
    }
    if (search) {
        base.andWhere((qb) => {
            qb.where("su.first_name", "like", `%${search}%`)
                .orWhere("su.last_name", "like", `%${search}%`)
                .orWhere("fu.first_name", "like", `%${search}%`)
                .orWhere("fu.last_name", "like", `%${search}%`)
                .orWhere("a.topic", "like", `%${search}%`);
        });
    }
    // Sorting (for your A–Z dropdown)
    if (sort === "az") {
        base.orderBy("su.last_name", "asc").orderBy("su.first_name", "asc");
    }
    else if (sort === "za") {
        base.orderBy("su.last_name", "desc").orderBy("su.first_name", "desc");
    }
    else if (sort === "oldest") {
        base.orderBy("a.date", "asc").orderBy("a.time_start", "asc");
    }
    else {
        base.orderBy("a.date", "desc").orderBy("a.time_start", "desc"); // latest default
    }
    // Total count + page results
    const countQ = base.clone().clearSelect().clearOrder().count({ total: "*" }).first();
    const dataQ = base.clone().limit(limit).offset(offset);
    const [countRow, data] = await Promise.all([countQ, dataQ]);
    // Transform into UI-friendly fields
    const formatted = data.map((r) => ({
        appointment_id: r.appointment_id,
        student_name: `${r.student_first_name} ${r.student_last_name}`,
        student_photo: r.student_photo,
        student_id: r.student_id,
        faculty_name: `${r.faculty_first_name} ${r.faculty_last_name}`,
        faculty_photo: r.faculty_photo,
        faculty_id: r.faculty_id,
        date: r.date,
        time_start: r.time_start,
        time_end: r.time_end,
        date_time_label: `${r.date} ${r.time_start} - ${r.time_end}`,
        priority: r.priority,
        priority_level: r.priority === "high" ? "High" : r.priority === "medium" ? "Medium" : "Low",
        status: r.status,
        topic: r.topic,
        department_id: r.department_id,
        department_name: r.department_name,
        department_abbrev: r.department_abbrev,
    }));
    return {
        page,
        limit,
        total: Number(countRow?.total ?? 0),
        data: formatted,
    };
}
async function updateBookingStatus(actor, appointment_id, body) {
    const status = String(body.status ?? "").trim().toLowerCase();
    if (!ALLOWED_STATUS.has(status))
        throw new Error("Invalid status");
    const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(actor.user_id);
    // If faculty_admin, ensure booking is within their dept
    if (isFacultyAdmin && !isSystemAdmin) {
        const row = await (0, db_1.default)("tb_appointment as a")
            .join("tb_student as s", "a.student_id", "s.student_id")
            .join("tb_course as c", "s.course_id", "c.course_id")
            .where("a.appointment_id", appointment_id)
            .select("c.department_id")
            .first();
        if (!row)
            throw new Error("Appointment not found");
        if (row.department_id !== actorDept)
            throw new Error("Forbidden");
    }
    await (0, db_1.default)("tb_appointment")
        .where({ appointment_id })
        .update({
        status,
        notes: body.notes ?? null,
        updated_at: new Date(),
    });
    return { success: true, appointment_id, status };
}
//# sourceMappingURL=admin.booking.service.js.map