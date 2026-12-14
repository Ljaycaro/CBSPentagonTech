import db from "../../db";
import { parsePage } from "../../utils/pagination";
import { nowLocalTime, todayLocal } from "../../utils/date";
import { v4 as uuidv4 } from "uuid";
import { createNotification } from "../../notification/notification.services";

const NON_BLOCKING_STATUSES = ["rejected", "cancelled"];
const UPCOMING_STATUSES = ["pending", "accepted", "confirmed", "rescheduled", "in_progress"];
const HISTORY_TERMINAL_STATUSES = ["completed", "finished", "rejected", "cancelled"];
const FEEDBACK_TARGET_STATUSES = new Set(["completed", "finished"]);
const SLOT_MINUTES = 30;
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];


function formatDateOnly(value: Date) {
  return value.toISOString().slice(0, 10);
}

function normalizeMonth(value?: string) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }

  if (!/^\d{4}-\d{2}$/.test(raw)) throw new Error("month must be in YYYY-MM format");
  return raw;
}

function normalizeDate(value: string | undefined, fieldName: string) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new Error(`${fieldName} must be in YYYY-MM-DD format`);
  return raw;
}

function normalizeRequiredDate(value: string | undefined, fieldName: string) {
  const raw = normalizeDate(value, fieldName);
  if (!raw) throw new Error(`${fieldName} is required`);
  return raw;
}

function normalizeTime(value: string | undefined, fieldName: string) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
  if (!match) throw new Error(`${fieldName} must be in HH:mm or HH:mm:ss format`);

  const hh = Number(match[1]);
  const mm = Number(match[2]);
  const ss = Number(match[3] ?? "00");
  if (hh > 23 || mm > 59 || ss > 59) throw new Error(`${fieldName} is invalid`);

  return `${match[1]}:${match[2]}:${String(ss).padStart(2, "0")}`;
}

function normalizeRequiredTime(value: string | undefined, fieldName: string) {
  const raw = normalizeTime(value, fieldName);
  if (!raw) throw new Error(`${fieldName} is required`);
  return raw;
}

function monthRange(month: string) {
  const [year, monthValue] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthValue - 1, 1));
  const end = new Date(Date.UTC(year, monthValue, 1));

  return {
    start: formatDateOnly(start),
    end: formatDateOnly(end),
  };
}

function timeToMinutes(value: string) {
  const [hh, mm] = value.split(":").map((part) => parseInt(part, 10));
  return hh * 60 + mm;
}

function minutesToTime(totalMinutes: number) {
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00`;
}

function generateSlots(start: string, end: string, slotMinutes = SLOT_MINUTES) {
  const slots: Array<{ time_start: string; time_end: string; time_label: string }> = [];
  let current = timeToMinutes(start);
  const limit = timeToMinutes(end);

  while (current + slotMinutes <= limit) {
    const next = current + slotMinutes;
    const time_start = minutesToTime(current);
    const time_end = minutesToTime(next);
    slots.push({
      time_start,
      time_end,
      time_label: `${formatTimeDisplay(time_start)}-${formatTimeDisplay(time_end)}`,
    });
    current = next;
  }

  return slots;
}

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return aStart < bEnd && aEnd > bStart;
}

function formatTimeDisplay(value: string) {
  const [hh, mm] = value.slice(0, 5).split(":").map(Number);
  const suffix = hh >= 12 ? "PM" : "AM";
  const normalizedHour = hh % 12 || 12;
  return `${normalizedHour}:${String(mm).padStart(2, "0")} ${suffix}`;
}

function parseStatusFilter(input: any) {
  const raw = String(input ?? "").trim();
  if (!raw) return [];

  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

async function getActorStudent(actor_user_id: string) {
  const student = await db("tb_student as s")
    .join("tb_user as u", "s.user_id", "u.user_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .join("tb_department as d", "c.department_id", "d.department_id")
    .where("s.user_id", actor_user_id)
    .select(
      "s.student_id",
      "s.user_id",
      "s.course_id",
      "s.year_level",
      "u.school_id",
      "u.first_name",
      "u.last_name",
      "u.profile_photo_url",
      "c.name as course_name",
      "c.abbreviation as course_abbreviation",
      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    )
    .first();

  if (!student) throw new Error("Student profile not found");
  return student;
}

async function getFaculty(faculty_id: string) {
  const faculty = await db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    .where("f.faculty_id", faculty_id)
    .select(
      "f.faculty_id",
      "f.user_id",
      "u.is_active",
      "u.first_name",
      "u.last_name",
      "u.profile_photo_url",
      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    )
    .first();

  if (!faculty) throw new Error("Faculty not found");
  return faculty;
}

function baseAppointmentQuery(student_id: string) {
  return db("tb_appointment as a")
    .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
    .join("tb_user as fu", "f.user_id", "fu.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    .select(
      "a.appointment_id",
      "a.student_id",
      "a.faculty_id",
      "a.date",
      "a.time_start",
      "a.time_end",
      "a.status",
      "a.priority",
      "a.topic",
      "a.reason",
      "a.notes",
      "a.created_at",
      "a.updated_at",
      "fu.user_id as faculty_user_id",
      "fu.school_id as faculty_school_id",
      "fu.first_name as faculty_first_name",
      "fu.last_name as faculty_last_name",
      "fu.email as faculty_email",
      "fu.profile_photo_url as faculty_photo",
      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    )
    .where("a.student_id", student_id);
}

function formatAppointmentCard(row: any) {
  return {
    appointment_id: row.appointment_id,
    status: row.status,
    priority: row.priority,
    topic: row.topic,
    reason: row.reason,
    notes: row.notes,
    date: row.date,
    time_start: row.time_start,
    time_end: row.time_end,
    time_label: `${formatTimeDisplay(row.time_start)}-${formatTimeDisplay(row.time_end)}`,
    faculty: {
      faculty_id: row.faculty_id,
      user_id: row.faculty_user_id,
      school_id: row.faculty_school_id,
      first_name: row.faculty_first_name,
      last_name: row.faculty_last_name,
      full_name: `${row.faculty_first_name} ${row.faculty_last_name}`,
      email: row.faculty_email,
      profile_photo_url: row.faculty_photo,
    },
    department: {
      department_id: row.department_id,
      name: row.department_name,
      abbreviation: row.department_abbreviation,
    },
  };
}

function formatCalendarAppointment(row: any) {
  const base = formatAppointmentCard(row);

  return {
    ...base,
    detail_url: `/student/appointments/${row.appointment_id}`,
    preview_text: row.reason,
  };
}

export async function listUpcomingAppointments(actor_user_id: string, q: any) {
  const actorStudent = await getActorStudent(actor_user_id);
  const { page, limit, offset } = parsePage(q);
  const search = String(q?.search ?? "").trim();

  const base = baseAppointmentQuery(actorStudent.student_id)
    .whereIn("a.status", UPCOMING_STATUSES)
    .andWhere((qb: any) => {
      qb.where("a.date", ">", db.raw("CURDATE()"))
        .orWhere((sameDay: any) => {
          sameDay.where("a.date", db.raw("CURDATE()")).andWhere("a.time_start", ">=", db.raw("CURTIME()"));
        });
    });

  if (search) {
    base.andWhere((qb: any) => {
      qb.where("fu.first_name", "like", `%${search}%`)
        .orWhere("fu.last_name", "like", `%${search}%`)
        .orWhere("d.name", "like", `%${search}%`)
        .orWhere("d.abbreviation", "like", `%${search}%`)
        .orWhere("a.topic", "like", `%${search}%`);
    });
  }

  base.orderBy("a.date", "asc").orderBy("a.time_start", "asc");

  const [countRow, rows] = await Promise.all([
    base.clone().clearSelect().clearOrder().count<{ total: any }>({ total: "*" }).first(),
    base.clone().limit(limit).offset(offset),
  ]);

  return {
    page,
    limit,
    total: Number(countRow?.total ?? 0),
    data: (rows as any[]).map(formatAppointmentCard),
  };
}

/**
 * Fetches all appointments for a specific date.
 * @param actor_user_id - The ID of the admin/user performing the request
 * @param dateInput - The target date (YYYY-MM-DD)
 */
export async function listAllAppointmentsByDate(actor_user_id: string, dateInput: string) {
  // 1. Validate actor (consistency check)
  const actor = await db("tb_user").where("user_id", actor_user_id).first();
  if (!actor) throw new Error("Actor not found");

  // 2. Normalize and validate the date
  const date = normalizeRequiredDate(dateInput, "date");

  // 3. Fetch appointments with faculty and student joins
  const rows = await db("tb_appointment as a")
    .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
    .join("tb_user as fu", "f.user_id", "fu.user_id")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_user as su", "s.user_id", "su.user_id")
    .where("a.date", date)
    .select(
      "a.appointment_id",
      "a.time_start",
      "a.time_end",
      "a.status",
      "a.topic", 
      "fu.first_name as faculty_first_name",
      "fu.last_name as faculty_last_name",
      "su.first_name as student_first_name",
      "su.last_name as student_last_name"
    )
    .orderBy("a.time_start", "asc");

  // 4. Format the response
  return rows.map((row) => ({
    appointment_id: row.appointment_id,
    faculty_name: `${row.faculty_first_name} ${row.faculty_last_name}`,
    student_name: `${row.student_first_name} ${row.student_last_name}`,
    time_start: row.time_start,
    time_end: row.time_end,
    time_label: `${formatTimeDisplay(row.time_start)}-${formatTimeDisplay(row.time_end)}`,
    status: row.status,
    reason: row.topic, // Mapping topic to reason
  }));
}

export async function listAppointmentHistory(actor_user_id: string, q: any) {
  const actorStudent = await getActorStudent(actor_user_id);
  const { page, limit, offset } = parsePage(q);
  const search = String(q?.search ?? "").trim();
  const date = normalizeDate(q?.date, "date");
  const statuses = parseStatusFilter(q?.status);

  const base = baseAppointmentQuery(actorStudent.student_id).andWhere((qb: any) => {
    qb.where("a.date", "<", db.raw("CURDATE()")).orWhereIn("a.status", HISTORY_TERMINAL_STATUSES);
  });

  if (date) {
    base.andWhere("a.date", date);
  }

  if (statuses.length) {
    base.whereIn("a.status", statuses);
  }

  if (search) {
    base.andWhere((qb: any) => {
      qb.where("fu.first_name", "like", `%${search}%`)
        .orWhere("fu.last_name", "like", `%${search}%`)
        .orWhere("a.topic", "like", `%${search}%`)
        .orWhere("d.name", "like", `%${search}%`)
        .orWhere("d.abbreviation", "like", `%${search}%`);
    });
  }

  base.orderBy("a.date", "desc").orderBy("a.time_start", "desc");

  const [countRow, rows] = await Promise.all([
    base.clone().clearSelect().clearOrder().count<{ total: any }>({ total: "*" }).first(),
    base.clone().limit(limit).offset(offset),
  ]);

  const appointmentIds = (rows as any[]).map((row) => String(row.appointment_id));
  let sentFeedbackByAppointment = new Map<string, string>();
  let receivedFeedbackByAppointment = new Map<string, string>();

  if (appointmentIds.length) {
    const feedbacks = await db("tb_feedback")
      .whereIn("appointment_id", appointmentIds)
      .andWhere((qb: any) => {
        qb.where("sender_id", actorStudent.user_id).orWhere("receiver_id", actorStudent.user_id);
      })
      .select("feedback_id", "appointment_id", "sender_id", "receiver_id");

    for (const feedback of feedbacks as any[]) {
      if (feedback.sender_id === actorStudent.user_id) {
        sentFeedbackByAppointment.set(String(feedback.appointment_id), String(feedback.feedback_id));
      }
      if (feedback.receiver_id === actorStudent.user_id) {
        receivedFeedbackByAppointment.set(String(feedback.appointment_id), String(feedback.feedback_id));
      }
    }
  }

  return {
    page,
    limit,
    total: Number(countRow?.total ?? 0),
    data: (rows as any[]).map((row) => {
      const sentFeedbackId = sentFeedbackByAppointment.get(String(row.appointment_id)) ?? null;
      const receivedFeedbackId = receivedFeedbackByAppointment.get(String(row.appointment_id)) ?? null;

      return {
        ...formatAppointmentCard(row),
        detail_url: `/student/appointments/${row.appointment_id}`,
        sent_feedback_id: sentFeedbackId,
        received_feedback_id: receivedFeedbackId,
        can_leave_feedback:
          FEEDBACK_TARGET_STATUSES.has(String(row.status).toLowerCase()) && !sentFeedbackId,
      };
    }),
  };
}

export async function getCalendarAppointments(actor_user_id: string, q: any) {
  const actorStudent = await getActorStudent(actor_user_id);
  const month = normalizeMonth(q?.month);
  const selectedDateInput = normalizeDate(q?.date, "date");
  const { start, end } = monthRange(month);

  const rows = await baseAppointmentQuery(actorStudent.student_id)
    .andWhere("a.date", ">=", start)
    .andWhere("a.date", "<", end)
    .whereIn("a.status", UPCOMING_STATUSES)
    .andWhere((qb: any) => {
      qb.where("a.date", ">", db.raw("CURDATE()"))
        .orWhere((sameDay: any) => {
          sameDay.where("a.date", db.raw("CURDATE()")).andWhere("a.time_start", ">=", db.raw("CURTIME()"));
        });
    })
    .orderBy("a.date", "asc")
    .orderBy("a.time_start", "asc");

  const datesMap = new Map<
    string,
    {
      date: string;
      total_appointments: number;
      pending_count: number;
      confirmed_count: number;
      other_count: number;
    }
  >();

  for (const row of rows as any[]) {
    const key = String(row.date);
    const current = datesMap.get(key) ?? {
      date: key,
      total_appointments: 0,
      pending_count: 0,
      confirmed_count: 0,
      other_count: 0,
    };

    current.total_appointments += 1;
    if (row.status === "pending") current.pending_count += 1;
    else if (row.status === "accepted" || row.status === "confirmed") current.confirmed_count += 1;
    else current.other_count += 1;
    datesMap.set(key, current);
  }

  const selected_date =
    selectedDateInput && selectedDateInput.startsWith(`${month}-`)
      ? selectedDateInput
      : String((rows as any[])[0]?.date ?? `${month}-01`);

  return {
    month,
    selected_date,
    dates: Array.from(datesMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
    selected_date_appointments: (rows as any[])
      .filter((row) => String(row.date) === selected_date)
      .map(formatCalendarAppointment),
  };
}

export async function getAppointmentDetail(actor_user_id: string, appointment_id: string) {
  const actorStudent = await getActorStudent(actor_user_id);

  const row = await baseAppointmentQuery(actorStudent.student_id)
    .andWhere("a.appointment_id", appointment_id)
    .first();

  if (!row) throw new Error("Appointment not found");

  const feedbackRows = await db("tb_feedback")
    .where({ appointment_id })
    .andWhere((qb: any) => {
      qb.where("sender_id", actorStudent.user_id).orWhere("receiver_id", actorStudent.user_id);
    })
    .select("feedback_id", "sender_id", "receiver_id", "feedback_text", "date_given");

  const sentFeedback = (feedbackRows as any[]).find((item) => item.sender_id === actorStudent.user_id) ?? null;
  const receivedFeedback = (feedbackRows as any[]).find((item) => item.receiver_id === actorStudent.user_id) ?? null;

  return {
    ...formatAppointmentCard(row),
    student: {
      student_id: actorStudent.student_id,
      user_id: actorStudent.user_id,
      school_id: actorStudent.school_id,
      first_name: actorStudent.first_name,
      last_name: actorStudent.last_name,
      full_name: `${actorStudent.first_name} ${actorStudent.last_name}`,
      profile_photo_url: actorStudent.profile_photo_url,
      course_id: actorStudent.course_id,
      course_name: actorStudent.course_name,
      course_abbreviation: actorStudent.course_abbreviation,
      year_level: actorStudent.year_level,
      program_label: `${actorStudent.course_abbreviation}-${actorStudent.year_level}`,
    },
    can_leave_feedback:
      FEEDBACK_TARGET_STATUSES.has(String(row.status).toLowerCase()) && !sentFeedback,
    sent_feedback: sentFeedback
      ? {
          feedback_id: sentFeedback.feedback_id,
          feedback_text: sentFeedback.feedback_text,
          date_given: sentFeedback.date_given,
          detail_url: `/student/feedbacks/${sentFeedback.feedback_id}`,
        }
      : null,
    received_feedback: receivedFeedback
      ? {
          feedback_id: receivedFeedback.feedback_id,
          feedback_text: receivedFeedback.feedback_text,
          date_given: receivedFeedback.date_given,
          detail_url: `/student/feedbacks/${receivedFeedback.feedback_id}`,
        }
      : null,
  };
}

export async function bookAppointment(
  actor_user_id: string,
  body: {
    faculty_id?: string;
    date?: string;
    time_start?: string;
    time_end?: string;
    topic?: string;
    reason?: string;
  }
) {
  const actorStudent = await getActorStudent(actor_user_id);
  const faculty_id = String(body.faculty_id ?? "").trim();
  if (!faculty_id) throw new Error("faculty_id is required");

  const date = normalizeRequiredDate(body.date, "date");
  const time_start = normalizeRequiredTime(body.time_start, "time_start");
  const time_end = normalizeRequiredTime(body.time_end, "time_end");
  const topic = String(body.topic ?? "").trim();
  const reason = String(body.reason ?? "").trim();

  if (!topic) throw new Error("topic is required");
  if (!reason) throw new Error("reason is required");
  if (timeToMinutes(time_end) - timeToMinutes(time_start) !== SLOT_MINUTES) {
    throw new Error(`Appointments must be booked in ${SLOT_MINUTES}-minute slots`);
  }

  // Both in local time. Previously the date was UTC but the time was local, so
  // between 00:00 and 08:00 (UTC+8) past slots from earlier "today" could be booked.
  const today = todayLocal();
  const currentTime = nowLocalTime();
  if (date < today || (date === today && time_start <= currentTime)) {
    throw new Error("Cannot book an appointment in the past");
  }

  const faculty = await getFaculty(faculty_id);
  if (!faculty.is_active) throw new Error("Faculty is no longer available for booking");
  const targetDate = new Date(`${date}T00:00:00`);
  const weekday = WEEKDAY_LABELS[targetDate.getDay()];

  const matchingSchedule = await db("tb_available_schedule")
    .where({ faculty_id, available_day: weekday })
    .andWhere("available_time_start", "<=", time_start)
    .andWhere("available_time_end", ">=", time_end)
    .first();

  if (!matchingSchedule) {
    throw new Error("Selected time is not within the faculty available schedule");
  }

  const appointment_id = uuidv4();

  // Check-then-insert must be atomic: without a lock two students could both
  // pass the conflict checks and book the same slot. Locking the faculty and
  // student rows serializes concurrent bookings for either of them.
  await db.transaction(async (trx) => {
    await trx("tb_faculty").where({ faculty_id }).forUpdate().first();
    await trx("tb_student").where({ student_id: actorStudent.student_id }).forUpdate().first();

    const facultyConflict = await trx("tb_appointment")
      .where({ faculty_id, date })
      .whereNotIn("status", NON_BLOCKING_STATUSES)
      .andWhere((qb: any) => {
        qb.where("time_start", "<", time_end).andWhere("time_end", ">", time_start);
      })
      .first();

    if (facultyConflict) {
      throw new Error("Selected time slot is no longer available");
    }

    const studentConflict = await trx("tb_appointment")
      .where({ student_id: actorStudent.student_id, date })
      .whereNotIn("status", NON_BLOCKING_STATUSES)
      .andWhere((qb: any) => {
        qb.where("time_start", "<", time_end).andWhere("time_end", ">", time_start);
      })
      .first();

    if (studentConflict) {
      throw new Error("You already have another appointment that overlaps this time slot");
    }

    await trx("tb_appointment").insert({
      appointment_id,
      faculty_id,
      student_id: actorStudent.student_id,
      date,
      time_start,
      time_end,
      status: "pending",
      topic,
      reason,
      notes: null,
      priority: "medium",
      created_at: new Date(),
      updated_at: new Date(),
    });
  });

  // notify faculty about the new appointment 
  createNotification({
    affected_user: faculty.user_id,
    actor_id: actorStudent.user_id,
    message: `You have a new appointment scheduled for ${date} from ${time_start} to ${time_end}.`,
    notification_type: "booking"
  });

  return {
    success: true,
    appointment_id,
    status: "pending",
    faculty: {
      faculty_id: faculty.faculty_id,
      full_name: `${faculty.first_name} ${faculty.last_name}`,
      department: {
        department_id: faculty.department_id,
        name: faculty.department_name,
        abbreviation: faculty.department_abbreviation,
      },
    },
    student: {
      student_id: actorStudent.student_id,
      full_name: `${actorStudent.first_name} ${actorStudent.last_name}`,
      school_id: actorStudent.school_id,
    },
    schedule: {
      date,
      time_start,
      time_end,
      time_label: `${formatTimeDisplay(time_start)}-${formatTimeDisplay(time_end)}`,
    },
    topic,
    reason,
  };
}
