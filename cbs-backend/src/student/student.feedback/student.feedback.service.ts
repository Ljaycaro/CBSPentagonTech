import db from "../../db";
import { v4 as uuidv4 } from "uuid";

const FEEDBACK_TARGET_STATUSES = new Set(["completed", "finished"]);

type FeedbackDirection = "all" | "sent" | "received";

function parsePage(q: any) {
  const page = Math.max(1, parseInt(q?.page ?? "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(q?.limit ?? "20", 10)));
  return { page, limit, offset: (page - 1) * limit };
}

function normalizeDirection(value: any): FeedbackDirection {
  const raw = String(value ?? "all").trim().toLowerCase();
  if (raw === "all" || raw === "sent" || raw === "received") return raw;
  throw new Error("direction must be all, sent, or received");
}

function normalizeDate(value: any) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new Error("date must be in YYYY-MM-DD format");
  return raw;
}

function normalizeTime(value: any) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
  if (!match) throw new Error("time must be in HH:mm or HH:mm:ss format");

  const hh = Number(match[1]);
  const mm = Number(match[2]);
  const ss = Number(match[3] ?? "00");
  if (hh > 23 || mm > 59 || ss > 59) throw new Error("time is invalid");

  return `${match[1]}:${match[2]}:${String(ss).padStart(2, "0")}`;
}

function formatTimeDisplay(value: string) {
  const [hh, mm] = value.slice(0, 5).split(":").map(Number);
  const suffix = hh >= 12 ? "PM" : "AM";
  const normalizedHour = hh % 12 || 12;
  return `${normalizedHour}:${String(mm).padStart(2, "0")} ${suffix}`;
}

async function getActorStudent(actor_user_id: string) {
  const student = await db("tb_student as s")
    .join("tb_user as u", "s.user_id", "u.user_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .join("tb_department as d", "c.department_id", "d.department_id")
    .where("s.user_id", actor_user_id)
    .select(
      "s.student_id",
      "u.user_id",
      "u.school_id",
      "u.first_name",
      "u.last_name",
      "c.course_id",
      "c.name as course_name",
      "c.abbreviation as course_abbreviation",
      "s.year_level",
      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    )
    .first();

  if (!student) throw new Error("Student profile not found");
  return student;
}

function baseFeedbackQuery() {
  return db("tb_feedback as f")
    .join("tb_appointment as a", "f.appointment_id", "a.appointment_id")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_user as su", "s.user_id", "su.user_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .join("tb_department as student_department", "c.department_id", "student_department.department_id")
    .join("tb_faculty as fac", "a.faculty_id", "fac.faculty_id")
    .join("tb_user as fu", "fac.user_id", "fu.user_id")
    .join("tb_department as faculty_department", "fac.department_id", "faculty_department.department_id")
    .join("tb_user as sender", "f.sender_id", "sender.user_id")
    .join("tb_user as receiver", "f.receiver_id", "receiver.user_id")
    .select(
      "f.feedback_id",
      "f.appointment_id",
      "f.sender_id",
      "f.receiver_id",
      "f.feedback_text",
      "f.date_given",
      "f.created_at",
      "a.status as appointment_status",
      "a.date as appointment_date",
      "a.time_start",
      "a.time_end",
      "a.priority",
      "a.topic",
      "fac.faculty_id",
      "fu.user_id as faculty_user_id",
      "fu.school_id as faculty_school_id",
      "fu.first_name as faculty_first_name",
      "fu.last_name as faculty_last_name",
      "fu.profile_photo_url as faculty_photo",
      "faculty_department.department_id as faculty_department_id",
      "faculty_department.name as faculty_department_name",
      "faculty_department.abbreviation as faculty_department_abbreviation",
      "s.student_id",
      "su.user_id as student_user_id",
      "su.school_id as student_school_id",
      "su.first_name as student_first_name",
      "su.last_name as student_last_name",
      "su.profile_photo_url as student_photo",
      "c.course_id",
      "c.name as course_name",
      "c.abbreviation as course_abbreviation",
      "s.year_level",
      "student_department.department_id as student_department_id",
      "student_department.name as student_department_name",
      "student_department.abbreviation as student_department_abbreviation",
      "sender.first_name as sender_first_name",
      "sender.last_name as sender_last_name",
      "receiver.first_name as receiver_first_name",
      "receiver.last_name as receiver_last_name"
    );
}

function applyDirectionScope(base: any, direction: FeedbackDirection, actor_user_id: string) {
  if (direction === "sent") {
    base.andWhere("f.sender_id", actor_user_id);
    return;
  }

  if (direction === "received") {
    base.andWhere("f.receiver_id", actor_user_id);
    return;
  }

  base.andWhere((qb: any) => {
    qb.where("f.sender_id", actor_user_id).orWhere("f.receiver_id", actor_user_id);
  });
}

function applyFeedbackFilters(base: any, q: any) {
  const search = String(q?.search ?? "").trim();
  const date = normalizeDate(q?.date);
  const time = normalizeTime(q?.time);

  if (date) {
    base.andWhere("a.date", date);
  }

  if (time) {
    base.andWhere("a.time_start", "<=", time).andWhere("a.time_end", ">", time);
  }

  if (search) {
    base.andWhere((qb: any) => {
      qb.where("fu.first_name", "like", `%${search}%`)
        .orWhere("fu.last_name", "like", `%${search}%`)
        .orWhere("fu.school_id", "like", `%${search}%`)
        .orWhere("faculty_department.name", "like", `%${search}%`)
        .orWhere("faculty_department.abbreviation", "like", `%${search}%`)
        .orWhere("a.topic", "like", `%${search}%`);
    });
  }
}

function formatFeedbackRow(row: any) {
  const direction =
    row.sender_id === row.student_user_id
      ? "sent"
      : row.receiver_id === row.student_user_id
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
      time_label: `${formatTimeDisplay(row.time_start)}-${formatTimeDisplay(row.time_end)}`,
      priority: row.priority,
      topic: row.topic,
    },
    faculty: {
      faculty_id: row.faculty_id,
      user_id: row.faculty_user_id,
      school_id: row.faculty_school_id,
      full_name: `${row.faculty_first_name} ${row.faculty_last_name}`,
      profile_photo_url: row.faculty_photo,
      department: {
        department_id: row.faculty_department_id,
        name: row.faculty_department_name,
        abbreviation: row.faculty_department_abbreviation,
      },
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
      department: {
        department_id: row.student_department_id,
        name: row.student_department_name,
        abbreviation: row.student_department_abbreviation,
      },
    },
    sender_name: `${row.sender_first_name} ${row.sender_last_name}`,
    receiver_name: `${row.receiver_first_name} ${row.receiver_last_name}`,
  };
}

export async function createAppointmentFeedback(
  actor_user_id: string,
  appointment_id: string,
  body: { feedback_text?: string; confirm?: boolean }
) {
  const actorStudent = await getActorStudent(actor_user_id);
  const feedback_text = String(body.feedback_text ?? "").trim();
  const confirm = Boolean(body.confirm);

  if (!confirm) throw new Error("Confirmation is required before submitting feedback");
  if (!feedback_text) throw new Error("feedback_text is required");

  const appointment = await db("tb_appointment as a")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_faculty as fac", "a.faculty_id", "fac.faculty_id")
    .where("a.appointment_id", appointment_id)
    .select(
      "a.appointment_id",
      "a.status",
      "s.student_id",
      "s.user_id as student_user_id",
      "fac.faculty_id",
      "fac.user_id as faculty_user_id"
    )
    .first();

  if (!appointment) throw new Error("Appointment not found");
  if (appointment.student_user_id !== actor_user_id || appointment.student_id !== actorStudent.student_id) {
    throw new Error("Forbidden");
  }
  if (!FEEDBACK_TARGET_STATUSES.has(String(appointment.status).toLowerCase())) {
    throw new Error("Feedback can only be submitted for completed appointments");
  }

  const existing = await db("tb_feedback")
    .where({
      appointment_id,
      sender_id: actor_user_id,
      receiver_id: appointment.faculty_user_id,
    })
    .first();

  if (existing) {
    throw new Error("Feedback already exists for this appointment");
  }

  const feedback_id = uuidv4();
  const today = new Date().toISOString().slice(0, 10);

  await db("tb_feedback").insert({
    feedback_id,
    appointment_id,
    sender_id: actor_user_id,
    receiver_id: appointment.faculty_user_id,
    feedback_text,
    date_given: today,
    created_at: new Date(),
  });

  return {
    success: true,
    feedback_id,
    appointment_id,
    receiver_id: appointment.faculty_user_id,
    feedback_text,
    date_given: today,
  };
}

export async function listStudentFeedbacks(actor_user_id: string, q: any, forcedDirection?: FeedbackDirection) {
  await getActorStudent(actor_user_id);
  const { page, limit, offset } = parsePage(q);
  const direction = forcedDirection ?? normalizeDirection(q?.direction);

  const base = baseFeedbackQuery();
  applyDirectionScope(base, direction, actor_user_id);
  applyFeedbackFilters(base, q);
  base.orderBy("a.date", "desc").orderBy("a.time_start", "desc").orderBy("f.created_at", "desc");

  const [countRow, rows] = await Promise.all([
    base.clone().clearSelect().clearOrder().count<{ total: any }>({ total: "*" }).first(),
    base.clone().limit(limit).offset(offset),
  ]);

  return {
    direction,
    page,
    limit,
    total: Number(countRow?.total ?? 0),
    data: (rows as any[]).map(formatFeedbackRow),
  };
}

export async function getStudentFeedbackDetail(actor_user_id: string, feedback_id: string) {
  await getActorStudent(actor_user_id);

  const row = await baseFeedbackQuery()
    .where("f.feedback_id", feedback_id)
    .andWhere((qb: any) => {
      qb.where("f.sender_id", actor_user_id).orWhere("f.receiver_id", actor_user_id);
    })
    .first();

  if (!row) throw new Error("Feedback not found");

  return formatFeedbackRow(row);
}
