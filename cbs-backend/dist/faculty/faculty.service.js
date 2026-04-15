import db from "../db";
const UPCOMING_ACCEPTED_STATUSES = ["accepted", "confirmed"];
function parsePage(q) {
    const page = Math.max(1, parseInt(q?.page ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(q?.limit ?? "20", 10)));
    return { page, limit, offset: (page - 1) * limit };
}
async function getActorFaculty(actor_user_id) {
    const faculty = await db("tb_faculty as f")
        .join("tb_user as u", "f.user_id", "u.user_id")
        .where("f.user_id", actor_user_id)
        .select("f.faculty_id", "f.department_id", "u.user_id", "u.first_name", "u.last_name")
        .first();
    if (!faculty)
        throw new Error("Faculty profile not found");
    return faculty;
}
function applySearch(base, search) {
    const value = search.trim();
    if (!value)
        return;
    base.andWhere((qb) => {
        qb.where("su.first_name", "like", `%${value}%`)
            .orWhere("su.last_name", "like", `%${value}%`)
            .orWhere("su.school_id", "like", `%${value}%`)
            .orWhere("c.abbreviation", "like", `%${value}%`)
            .orWhere("a.topic", "like", `%${value}%`)
            .orWhere("a.reason", "like", `%${value}%`);
    });
}
function baseAppointmentQuery(faculty_id) {
    return db("tb_appointment as a")
        .join("tb_student as s", "a.student_id", "s.student_id")
        .join("tb_user as su", "s.user_id", "su.user_id")
        .join("tb_course as c", "s.course_id", "c.course_id")
        .where("a.faculty_id", faculty_id)
        .select("a.appointment_id", "a.faculty_id", "a.student_id", "a.date", "a.time_start", "a.time_end", "a.status", "a.priority", "a.topic", "a.reason", "a.notes", "a.created_at", "a.updated_at", "su.school_id as student_school_id", "su.first_name as student_first_name", "su.last_name as student_last_name", "su.profile_photo_url as student_photo", "c.course_id", "c.name as course_name", "c.abbreviation as course_abbreviation", "s.year_level");
}
function formatAppointmentCard(row) {
    return {
        appointment_id: row.appointment_id,
        status: row.status,
        priority: row.priority,
        topic: row.topic,
        reason: row.reason,
        date: row.date,
        time_start: row.time_start,
        time_end: row.time_end,
        student_name: `${row.student_first_name} ${row.student_last_name}`,
        student_photo: row.student_photo,
        student_school_id: row.student_school_id,
        student_id: row.student_id,
        course_id: row.course_id,
        course_name: row.course_name,
        course_abbreviation: row.course_abbreviation,
        year_level: row.year_level,
        student_program_label: `${row.course_abbreviation}-${row.year_level}`,
        time_label: `${row.time_start}-${row.time_end}`,
    };
}
export async function listPendingAppointments(actor_user_id, q) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const { page, limit, offset } = parsePage(q);
    const search = String(q?.search ?? "").trim();
    const base = baseAppointmentQuery(actorFaculty.faculty_id)
        .andWhere("a.status", "pending")
        .andWhere("a.date", ">=", db.raw("CURDATE()"));
    applySearch(base, search);
    base.orderBy("a.date", "asc").orderBy("a.time_start", "asc");
    const [countRow, rows] = await Promise.all([
        base.clone().clearSelect().clearOrder().count({ total: "*" }).first(),
        base.clone().limit(limit).offset(offset),
    ]);
    return {
        page,
        limit,
        total: Number(countRow?.total ?? 0),
        data: rows.map(formatAppointmentCard),
    };
}
export async function listUpcomingAppointments(actor_user_id, q) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const { page, limit, offset } = parsePage(q);
    const search = String(q?.search ?? "").trim();
    const base = baseAppointmentQuery(actorFaculty.faculty_id)
        .whereIn("a.status", UPCOMING_ACCEPTED_STATUSES)
        .andWhere((qb) => {
        qb.where("a.date", ">", db.raw("CURDATE()"))
            .orWhere((sameDay) => {
            sameDay
                .where("a.date", db.raw("CURDATE()"))
                .andWhere("a.time_start", ">=", db.raw("CURTIME()"));
        });
    });
    applySearch(base, search);
    base.orderBy("a.date", "asc").orderBy("a.time_start", "asc");
    const [countRow, rows] = await Promise.all([
        base.clone().clearSelect().clearOrder().count({ total: "*" }).first(),
        base.clone().limit(limit).offset(offset),
    ]);
    return {
        page,
        limit,
        total: Number(countRow?.total ?? 0),
        data: rows.map(formatAppointmentCard),
    };
}
export async function getAppointmentDetail(actor_user_id, appointment_id) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const row = await baseAppointmentQuery(actorFaculty.faculty_id)
        .where("a.appointment_id", appointment_id)
        .first();
    if (!row)
        throw new Error("Appointment not found");
    return {
        appointment_id: row.appointment_id,
        faculty_id: row.faculty_id,
        student_id: row.student_id,
        status: row.status,
        priority: row.priority,
        topic: row.topic,
        reason: row.reason,
        notes: row.notes,
        date: row.date,
        time_start: row.time_start,
        time_end: row.time_end,
        time_label: `${row.time_start}-${row.time_end}`,
        can_review: row.status === "pending",
        student: {
            student_id: row.student_id,
            school_id: row.student_school_id,
            first_name: row.student_first_name,
            last_name: row.student_last_name,
            full_name: `${row.student_first_name} ${row.student_last_name}`,
            profile_photo_url: row.student_photo,
            course_id: row.course_id,
            course_name: row.course_name,
            course_abbreviation: row.course_abbreviation,
            year_level: row.year_level,
            program_label: `${row.course_abbreviation}-${row.year_level}`,
        },
    };
}
function resolveDecisionStatus(input) {
    const value = String(input ?? "").trim().toLowerCase();
    if (value === "accept" || value === "accepted")
        return "accepted";
    if (value === "reject" || value === "rejected")
        return "rejected";
    throw new Error("Invalid action. Use accept or reject.");
}
export async function reviewAppointment(actor_user_id, appointment_id, body) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const status = resolveDecisionStatus(body.action ?? body.status ?? "");
    const appointment = await db("tb_appointment")
        .where({
        appointment_id,
        faculty_id: actorFaculty.faculty_id,
    })
        .select("appointment_id", "status")
        .first();
    if (!appointment)
        throw new Error("Appointment not found");
    if (appointment.status !== "pending") {
        throw new Error("Only pending appointments can be accepted or rejected");
    }
    await db("tb_appointment")
        .where({ appointment_id })
        .update({
        status,
        notes: body.notes ?? null,
        updated_at: new Date(),
    });
    return {
        success: true,
        appointment_id,
        status,
    };
}
//# sourceMappingURL=faculty.service.js.map