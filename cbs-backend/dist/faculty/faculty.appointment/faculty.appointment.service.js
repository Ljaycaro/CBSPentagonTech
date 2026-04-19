"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listPendingAppointments = listPendingAppointments;
exports.listUpcomingAppointments = listUpcomingAppointments;
exports.listAppointmentHistory = listAppointmentHistory;
exports.getCalendarAppointments = getCalendarAppointments;
exports.getAppointmentDetail = getAppointmentDetail;
exports.reviewAppointment = reviewAppointment;
exports.updateAppointmentPriority = updateAppointmentPriority;
const db_1 = __importDefault(require("../../db"));
const UPCOMING_ACCEPTED_STATUSES = ["accepted", "confirmed"];
const APPOINTMENT_PRIORITIES = new Set(["low", "medium", "high"]);
const APPOINTMENT_STATUSES = new Set([
    "pending",
    "accepted",
    "confirmed",
    "rejected",
    "cancelled",
    "rescheduled",
    "completed",
    "finished",
    "in_progress",
]);
function parsePage(q) {
    const page = Math.max(1, parseInt(q?.page ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(q?.limit ?? "20", 10)));
    return { page, limit, offset: (page - 1) * limit };
}
async function getActorFaculty(actor_user_id) {
    const faculty = await (0, db_1.default)("tb_faculty as f")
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
    return (0, db_1.default)("tb_appointment as a")
        .join("tb_student as s", "a.student_id", "s.student_id")
        .join("tb_user as su", "s.user_id", "su.user_id")
        .join("tb_course as c", "s.course_id", "c.course_id")
        .where("a.faculty_id", faculty_id)
        .select("a.appointment_id", "a.faculty_id", "a.student_id", "a.date", "a.time_start", "a.time_end", "a.status", "a.priority", "a.topic", "a.reason", "a.notes", "a.created_at", "a.updated_at", "su.school_id as student_school_id", "su.first_name as student_first_name", "su.last_name as student_last_name", "su.profile_photo_url as student_photo", "c.course_id", "c.name as course_name", "c.abbreviation as course_abbreviation", "s.year_level");
}
function formatDateOnly(value) {
    return value.toISOString().slice(0, 10);
}
function normalizeMonth(value) {
    const raw = String(value ?? "").trim();
    if (!raw) {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    }
    if (!/^\d{4}-\d{2}$/.test(raw))
        throw new Error("month must be in YYYY-MM format");
    return raw;
}
function normalizeDate(value, fieldName) {
    const raw = String(value ?? "").trim();
    if (!raw)
        return "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw))
        throw new Error(`${fieldName} must be in YYYY-MM-DD format`);
    return raw;
}
function monthRange(month) {
    const [year, monthValue] = month.split("-").map(Number);
    const start = new Date(Date.UTC(year, monthValue - 1, 1));
    const end = new Date(Date.UTC(year, monthValue, 1));
    return {
        start: formatDateOnly(start),
        end: formatDateOnly(end),
    };
}
function parseStatusFilter(input) {
    const raw = String(input ?? "").trim();
    if (!raw)
        return [];
    const values = raw
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
    for (const value of values) {
        if (!APPOINTMENT_STATUSES.has(value)) {
            throw new Error(`Invalid status filter: ${value}`);
        }
    }
    return values;
}
function formatAppointmentCard(row) {
    return {
        appointment_id: row.appointment_id,
        status: row.status,
        priority: row.priority,
        priority_label: row.priority === "high"
            ? "High"
            : row.priority === "medium"
                ? "Medium"
                : "Low",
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
function formatCalendarAppointment(row) {
    const base = formatAppointmentCard(row);
    return {
        ...base,
        notes: row.notes,
        created_at: row.created_at,
        updated_at: row.updated_at,
        detail_url: `/faculty/appointments/${row.appointment_id}`,
    };
}
async function listPendingAppointments(actor_user_id, q) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const { page, limit, offset } = parsePage(q);
    const search = String(q?.search ?? "").trim();
    const base = baseAppointmentQuery(actorFaculty.faculty_id)
        .andWhere("a.status", "pending")
        .andWhere("a.date", ">=", db_1.default.raw("CURDATE()"));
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
async function listUpcomingAppointments(actor_user_id, q) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const { page, limit, offset } = parsePage(q);
    const search = String(q?.search ?? "").trim();
    const base = baseAppointmentQuery(actorFaculty.faculty_id)
        .whereIn("a.status", UPCOMING_ACCEPTED_STATUSES)
        .andWhere((qb) => {
        qb.where("a.date", ">", db_1.default.raw("CURDATE()"))
            .orWhere((sameDay) => {
            sameDay
                .where("a.date", db_1.default.raw("CURDATE()"))
                .andWhere("a.time_start", ">=", db_1.default.raw("CURTIME()"));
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
async function listAppointmentHistory(actor_user_id, q) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const { page, limit, offset } = parsePage(q);
    const search = String(q?.search ?? "").trim();
    const statusFilter = parseStatusFilter(q?.status);
    const date = normalizeDate(q?.date, "date");
    const base = baseAppointmentQuery(actorFaculty.faculty_id).andWhere((qb) => {
        qb.where("a.date", "<", db_1.default.raw("CURDATE()"))
            .orWhereIn("a.status", ["completed", "finished", "rejected", "cancelled"]);
    });
    if (statusFilter.length) {
        base.whereIn("a.status", statusFilter);
    }
    if (date) {
        base.andWhere("a.date", date);
    }
    applySearch(base, search);
    base.orderBy("a.date", "desc").orderBy("a.time_start", "desc");
    const [countRow, rows] = await Promise.all([
        base.clone().clearSelect().clearOrder().count({ total: "*" }).first(),
        base.clone().limit(limit).offset(offset),
    ]);
    const appointmentIds = rows.map((row) => row.appointment_id);
    let feedbackMap = new Map();
    if (appointmentIds.length) {
        const feedbackRows = await (0, db_1.default)("tb_feedback")
            .whereIn("appointment_id", appointmentIds)
            .andWhere("sender_id", actorFaculty.user_id)
            .select("feedback_id", "appointment_id");
        feedbackMap = new Map(feedbackRows.map((row) => [String(row.appointment_id), { feedback_id: String(row.feedback_id) }]));
    }
    return {
        page,
        limit,
        total: Number(countRow?.total ?? 0),
        data: rows.map((row) => {
            const card = formatAppointmentCard(row);
            const feedback = feedbackMap.get(String(row.appointment_id));
            return {
                ...card,
                detail_url: `/faculty/appointments/${row.appointment_id}`,
                has_feedback: Boolean(feedback),
                feedback_id: feedback?.feedback_id ?? null,
                feedback_detail_url: feedback ? `/faculty/feedbacks/${feedback.feedback_id}` : null,
                can_leave_feedback: ["completed", "finished"].includes(String(row.status)) && !feedback,
            };
        }),
    };
}
async function getCalendarAppointments(actor_user_id, q) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const month = normalizeMonth(q?.month);
    const { start, end } = monthRange(month);
    const selectedDateInput = normalizeDate(q?.date, "date");
    const statusFilter = parseStatusFilter(q?.status);
    const monthQuery = baseAppointmentQuery(actorFaculty.faculty_id)
        .andWhere("a.date", ">=", start)
        .andWhere("a.date", "<", end);
    if (statusFilter.length) {
        monthQuery.whereIn("a.status", statusFilter);
    }
    else {
        monthQuery.whereNotIn("a.status", ["rejected", "cancelled"]);
    }
    monthQuery.orderBy("a.date", "asc").orderBy("a.time_start", "asc");
    const monthRows = await monthQuery;
    const datesMap = new Map();
    for (const row of monthRows) {
        const key = String(row.date);
        const current = datesMap.get(key) ?? {
            date: key,
            total_appointments: 0,
            pending_count: 0,
            accepted_count: 0,
            completed_count: 0,
            other_count: 0,
        };
        current.total_appointments += 1;
        if (row.status === "pending")
            current.pending_count += 1;
        else if (UPCOMING_ACCEPTED_STATUSES.includes(String(row.status)))
            current.accepted_count += 1;
        else if (row.status === "completed" || row.status === "finished")
            current.completed_count += 1;
        else
            current.other_count += 1;
        datesMap.set(key, current);
    }
    const selected_date = selectedDateInput && selectedDateInput.startsWith(`${month}-`)
        ? selectedDateInput
        : monthRows.length
            ? String(monthRows[0].date)
            : `${month}-01`;
    const selected_date_appointments = monthRows
        .filter((row) => String(row.date) === selected_date)
        .map(formatCalendarAppointment);
    return {
        month,
        selected_date,
        dates: Array.from(datesMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
        selected_date_appointments,
    };
}
async function getAppointmentDetail(actor_user_id, appointment_id) {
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
        can_set_priority: true,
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
function normalizePriority(input) {
    const value = String(input ?? "").trim().toLowerCase();
    if (!APPOINTMENT_PRIORITIES.has(value)) {
        throw new Error("Invalid priority. Use low, medium, or high.");
    }
    return value;
}
function resolveDecisionStatus(input) {
    const value = String(input ?? "").trim().toLowerCase();
    if (value === "accept" || value === "accepted")
        return "accepted";
    if (value === "reject" || value === "rejected")
        return "rejected";
    throw new Error("Invalid action. Use accept or reject.");
}
async function reviewAppointment(actor_user_id, appointment_id, body) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const status = resolveDecisionStatus(body.action ?? body.status ?? "");
    const appointment = await (0, db_1.default)("tb_appointment")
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
    await (0, db_1.default)("tb_appointment")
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
async function updateAppointmentPriority(actor_user_id, appointment_id, body) {
    const actorFaculty = await getActorFaculty(actor_user_id);
    const priority = normalizePriority(body.priority ?? "");
    const appointment = await (0, db_1.default)("tb_appointment")
        .where({
        appointment_id,
        faculty_id: actorFaculty.faculty_id,
    })
        .select("appointment_id")
        .first();
    if (!appointment)
        throw new Error("Appointment not found");
    await (0, db_1.default)("tb_appointment")
        .where({ appointment_id })
        .update({
        priority,
        updated_at: new Date(),
    });
    return {
        success: true,
        appointment_id,
        priority,
    };
}
//# sourceMappingURL=faculty.appointment.service.js.map