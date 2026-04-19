"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAppointmentFeedback = createAppointmentFeedback;
exports.listFacultyFeedbacks = listFacultyFeedbacks;
exports.getFacultyFeedbackDetail = getFacultyFeedbackDetail;
const db_1 = __importDefault(require("../../db"));
const uuid_1 = require("uuid");
const FEEDBACK_TARGET_STATUSES = new Set(["completed", "finished"]);
function parsePage(q) {
    const page = Math.max(1, parseInt(q?.page ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(q?.limit ?? "20", 10)));
    return { page, limit, offset: (page - 1) * limit };
}
async function getActorScope(actor_user_id) {
    const roles = await (0, db_1.default)("tb_user_group as ug")
        .join("tb_group as g", "ug.group_id", "g.group_id")
        .where("ug.user_id", actor_user_id)
        .select("g.name");
    const roleSet = new Set(roles.map((r) => r.name));
    const isSystemAdmin = roleSet.has("system_admin");
    const actorFaculty = await (0, db_1.default)("tb_faculty as f")
        .join("tb_user as u", "f.user_id", "u.user_id")
        .where("f.user_id", actor_user_id)
        .select("f.faculty_id", "f.department_id", "u.user_id", "u.first_name", "u.last_name")
        .first();
    if (!actorFaculty)
        throw new Error("Faculty profile not found");
    return {
        isSystemAdmin,
        actorFaculty,
    };
}
function normalizeDirection(value) {
    const raw = String(value ?? "all").trim().toLowerCase();
    if (raw === "all" || raw === "sent" || raw === "received")
        return raw;
    throw new Error("direction must be all, sent, or received");
}
function normalizeDate(value) {
    const raw = String(value ?? "").trim();
    if (!raw)
        return "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw))
        throw new Error("date must be in YYYY-MM-DD format");
    return raw;
}
function normalizeTime(value) {
    const raw = String(value ?? "").trim();
    if (!raw)
        return "";
    const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
    if (!match)
        throw new Error("time must be in HH:mm or HH:mm:ss format");
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    const seconds = Number(match[3] ?? "00");
    if (hours > 23 || minutes > 59 || seconds > 59) {
        throw new Error("time is invalid");
    }
    return `${match[1]}:${match[2]}:${String(seconds).padStart(2, "0")}`;
}
function baseFeedbackQuery() {
    return (0, db_1.default)("tb_feedback as f")
        .join("tb_appointment as a", "f.appointment_id", "a.appointment_id")
        .join("tb_faculty as fac", "a.faculty_id", "fac.faculty_id")
        .join("tb_user as fu", "fac.user_id", "fu.user_id")
        .join("tb_student as s", "a.student_id", "s.student_id")
        .join("tb_user as su", "s.user_id", "su.user_id")
        .join("tb_course as c", "s.course_id", "c.course_id")
        .join("tb_department as d", "c.department_id", "d.department_id")
        .join("tb_user as sender", "f.sender_id", "sender.user_id")
        .join("tb_user as receiver", "f.receiver_id", "receiver.user_id")
        .select("f.feedback_id", "f.appointment_id", "f.sender_id", "f.receiver_id", "f.feedback_text", "f.date_given", "f.created_at", "a.status as appointment_status", "a.date as appointment_date", "a.time_start", "a.time_end", "a.priority", "a.topic", "fac.faculty_id", "fu.user_id as faculty_user_id", "fu.first_name as faculty_first_name", "fu.last_name as faculty_last_name", "s.student_id", "su.user_id as student_user_id", "su.school_id as student_school_id", "su.first_name as student_first_name", "su.last_name as student_last_name", "su.profile_photo_url as student_photo", "c.course_id", "c.name as course_name", "c.abbreviation as course_abbreviation", "s.year_level", "d.department_id", "d.name as department_name", "d.abbreviation as department_abbreviation", "sender.first_name as sender_first_name", "sender.last_name as sender_last_name", "receiver.first_name as receiver_first_name", "receiver.last_name as receiver_last_name");
}
function applyFeedbackFilters(base, q, isSystemAdmin) {
    const search = String(q?.search ?? "").trim();
    const date = normalizeDate(q?.date);
    const time = normalizeTime(q?.time);
    const department_id = String(q?.department_id ?? "").trim();
    if (date) {
        base.andWhere("a.date", date);
    }
    if (time) {
        base.andWhere("a.time_start", "<=", time).andWhere("a.time_end", ">", time);
    }
    if (department_id) {
        if (!isSystemAdmin)
            throw new Error("department_id filter is only available for system admins");
        base.andWhere("d.department_id", department_id);
    }
    if (search) {
        base.andWhere((qb) => {
            qb.where("su.first_name", "like", `%${search}%`)
                .orWhere("su.last_name", "like", `%${search}%`)
                .orWhere("su.school_id", "like", `%${search}%`)
                .orWhere("c.abbreviation", "like", `%${search}%`)
                .orWhere("c.name", "like", `%${search}%`);
        });
    }
}
function applyDirectionScope(base, direction, actor_user_id, isSystemAdmin) {
    if (direction === "sent") {
        base.andWhere("f.sender_id", "=", db_1.default.ref("fu.user_id"));
        if (!isSystemAdmin)
            base.andWhere("f.sender_id", actor_user_id);
        return;
    }
    if (direction === "received") {
        base.andWhere("f.receiver_id", "=", db_1.default.ref("fu.user_id"));
        if (!isSystemAdmin)
            base.andWhere("f.receiver_id", actor_user_id);
        return;
    }
    base.andWhere((qb) => {
        qb.whereRaw("f.sender_id = fu.user_id").orWhereRaw("f.receiver_id = fu.user_id");
    });
    if (!isSystemAdmin) {
        base.andWhere((qb) => {
            qb.where("f.sender_id", actor_user_id).orWhere("f.receiver_id", actor_user_id);
        });
    }
}
function formatFeedbackRow(row) {
    const direction = row.sender_id === row.faculty_user_id
        ? "sent"
        : row.receiver_id === row.faculty_user_id
            ? "received"
            : "other";
    return {
        feedback_id: row.feedback_id,
        appointment_id: row.appointment_id,
        feedback_text: row.feedback_text,
        date_given: row.date_given,
        created_at: row.created_at,
        direction,
        appointment: {
            appointment_id: row.appointment_id,
            status: row.appointment_status,
            date: row.appointment_date,
            time_start: row.time_start,
            time_end: row.time_end,
            time_label: `${row.time_start}-${row.time_end}`,
            priority: row.priority,
            topic: row.topic,
        },
        faculty: {
            faculty_id: row.faculty_id,
            user_id: row.faculty_user_id,
            full_name: `${row.faculty_first_name} ${row.faculty_last_name}`,
        },
        student: {
            student_id: row.student_id,
            user_id: row.student_user_id,
            school_id: row.student_school_id,
            full_name: `${row.student_first_name} ${row.student_last_name}`,
            profile_photo_url: row.student_photo,
            course_id: row.course_id,
            course_name: row.course_name,
            course_abbreviation: row.course_abbreviation,
            year_level: row.year_level,
            program_label: `${row.course_abbreviation}-${row.year_level}`,
        },
        department: {
            department_id: row.department_id,
            name: row.department_name,
            abbreviation: row.department_abbreviation,
        },
        sender_name: `${row.sender_first_name} ${row.sender_last_name}`,
        receiver_name: `${row.receiver_first_name} ${row.receiver_last_name}`,
    };
}
async function createAppointmentFeedback(actor_user_id, appointment_id, body) {
    const { actorFaculty } = await getActorScope(actor_user_id);
    const feedback_text = String(body.feedback_text ?? "").trim();
    const confirm = Boolean(body.confirm);
    if (!confirm)
        throw new Error("Confirmation is required before submitting feedback");
    if (!feedback_text)
        throw new Error("feedback_text is required");
    const appointment = await (0, db_1.default)("tb_appointment as a")
        .join("tb_faculty as fac", "a.faculty_id", "fac.faculty_id")
        .join("tb_student as s", "a.student_id", "s.student_id")
        .where("a.appointment_id", appointment_id)
        .select("a.appointment_id", "a.status", "a.date", "a.time_start", "a.time_end", "fac.faculty_id", "fac.user_id as faculty_user_id", "s.student_id", "s.user_id as student_user_id")
        .first();
    if (!appointment)
        throw new Error("Appointment not found");
    if (appointment.faculty_user_id !== actor_user_id || appointment.faculty_id !== actorFaculty.faculty_id) {
        throw new Error("Forbidden");
    }
    if (!FEEDBACK_TARGET_STATUSES.has(String(appointment.status).toLowerCase())) {
        throw new Error("Feedback can only be submitted for completed appointments");
    }
    const existing = await (0, db_1.default)("tb_feedback")
        .where({
        appointment_id,
        sender_id: actor_user_id,
        receiver_id: appointment.student_user_id,
    })
        .first();
    if (existing) {
        throw new Error("Feedback already exists for this appointment");
    }
    const feedback_id = (0, uuid_1.v4)();
    const today = new Date().toISOString().slice(0, 10);
    await (0, db_1.default)("tb_feedback").insert({
        feedback_id,
        appointment_id,
        sender_id: actor_user_id,
        receiver_id: appointment.student_user_id,
        feedback_text,
        date_given: today,
        created_at: new Date(),
    });
    return {
        success: true,
        feedback_id,
        appointment_id,
        receiver_id: appointment.student_user_id,
        feedback_text,
        date_given: today,
    };
}
async function listFacultyFeedbacks(actor_user_id, q, forcedDirection) {
    const { isSystemAdmin } = await getActorScope(actor_user_id);
    const { page, limit, offset } = parsePage(q);
    const direction = forcedDirection ?? normalizeDirection(q?.direction);
    const base = baseFeedbackQuery();
    applyDirectionScope(base, direction, actor_user_id, isSystemAdmin);
    applyFeedbackFilters(base, q, isSystemAdmin);
    base.orderBy("a.date", "desc").orderBy("a.time_start", "desc").orderBy("f.created_at", "desc");
    const [countRow, rows] = await Promise.all([
        base.clone().clearSelect().clearOrder().count({ total: "*" }).first(),
        base.clone().limit(limit).offset(offset),
    ]);
    return {
        direction,
        page,
        limit,
        total: Number(countRow?.total ?? 0),
        data: rows.map(formatFeedbackRow),
    };
}
async function getFacultyFeedbackDetail(actor_user_id, feedback_id) {
    const { isSystemAdmin } = await getActorScope(actor_user_id);
    const base = baseFeedbackQuery().where("f.feedback_id", feedback_id);
    if (!isSystemAdmin) {
        base.andWhere((qb) => {
            qb.where("f.sender_id", actor_user_id).orWhere("f.receiver_id", actor_user_id);
        });
    }
    else {
        base.andWhere((qb) => {
            qb.whereRaw("f.sender_id = fu.user_id").orWhereRaw("f.receiver_id = fu.user_id");
        });
    }
    const row = await base.first();
    if (!row)
        throw new Error("Feedback not found");
    return formatFeedbackRow(row);
}
//# sourceMappingURL=faculty.feedback.service.js.map