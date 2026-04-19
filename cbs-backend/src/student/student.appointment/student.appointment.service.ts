import db from "../../db";
import { v4 as uuidv4 } from "uuid";

const NON_BLOCKING_STATUSES = ["rejected", "cancelled"];
const UPCOMING_STATUSES = ["pending", "accepted", "confirmed", "rescheduled", "in_progress"];
const SLOT_MINUTES = 30;
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parsePage(q: any) {
  const page = Math.max(1, parseInt(q?.page ?? "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(q?.limit ?? "20", 10)));
  return { page, limit, offset: (page - 1) * limit };
}

function normalizeDate(value: string | undefined, fieldName: string) {
  const raw = String(value ?? "").trim();
  if (!raw) throw new Error(`${fieldName} is required`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new Error(`${fieldName} must be in YYYY-MM-DD format`);
  return raw;
}

function normalizeTime(value: string | undefined, fieldName: string) {
  const raw = String(value ?? "").trim();
  if (!raw) throw new Error(`${fieldName} is required`);
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
  if (!match) throw new Error(`${fieldName} must be in HH:mm or HH:mm:ss format`);

  const hh = Number(match[1]);
  const mm = Number(match[2]);
  const ss = Number(match[3] ?? "00");
  if (hh > 23 || mm > 59 || ss > 59) throw new Error(`${fieldName} is invalid`);

  return `${match[1]}:${match[2]}:${String(ss).padStart(2, "0")}`;
}

function timeToMinutes(value: string) {
  const [hh, mm] = value.split(":").map((part) => parseInt(part, 10));
  return hh * 60 + mm;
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

async function getActorStudent(actor_user_id: string) {
  const student = await db("tb_student as s")
    .join("tb_user as u", "s.user_id", "u.user_id")
    .where("s.user_id", actor_user_id)
    .select(
      "s.student_id",
      "s.user_id",
      "s.course_id",
      "s.year_level",
      "u.school_id",
      "u.first_name",
      "u.last_name"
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

export async function listUpcomingAppointments(actor_user_id: string, q: any) {
  const actorStudent = await getActorStudent(actor_user_id);
  const { page, limit, offset } = parsePage(q);
  const search = String(q?.search ?? "").trim();

  const base = db("tb_appointment as a")
    .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
    .join("tb_user as fu", "f.user_id", "fu.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    .where("a.student_id", actorStudent.student_id)
    .whereIn("a.status", UPCOMING_STATUSES)
    .andWhere((qb: any) => {
      qb.where("a.date", ">", db.raw("CURDATE()"))
        .orWhere((sameDay: any) => {
          sameDay.where("a.date", db.raw("CURDATE()")).andWhere("a.time_start", ">=", db.raw("CURTIME()"));
        });
    })
    .select(
      "a.appointment_id",
      "a.date",
      "a.time_start",
      "a.time_end",
      "a.status",
      "a.priority",
      "a.topic",
      "a.reason",
      "f.faculty_id",
      "fu.first_name as faculty_first_name",
      "fu.last_name as faculty_last_name",
      "fu.profile_photo_url as faculty_photo",
      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    );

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
    data: (rows as any[]).map((row) => ({
      appointment_id: row.appointment_id,
      status: row.status,
      priority: row.priority,
      topic: row.topic,
      reason: row.reason,
      date: row.date,
      time_start: row.time_start,
      time_end: row.time_end,
      time_label: `${formatTimeDisplay(row.time_start)}-${formatTimeDisplay(row.time_end)}`,
      faculty: {
        faculty_id: row.faculty_id,
        full_name: `${row.faculty_first_name} ${row.faculty_last_name}`,
        profile_photo_url: row.faculty_photo,
      },
      department: {
        department_id: row.department_id,
        name: row.department_name,
        abbreviation: row.department_abbreviation,
      },
    })),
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

  const date = normalizeDate(body.date, "date");
  const time_start = normalizeTime(body.time_start, "time_start");
  const time_end = normalizeTime(body.time_end, "time_end");
  const topic = String(body.topic ?? "").trim();
  const reason = String(body.reason ?? "").trim();

  if (!topic) throw new Error("topic is required");
  if (!reason) throw new Error("reason is required");
  if (timeToMinutes(time_end) - timeToMinutes(time_start) !== SLOT_MINUTES) {
    throw new Error(`Appointments must be booked in ${SLOT_MINUTES}-minute slots`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const currentTime = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}:00`;
  if (date < today || (date === today && time_start <= currentTime)) {
    throw new Error("Cannot book an appointment in the past");
  }

  const faculty = await getFaculty(faculty_id);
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

  const facultyConflict = await db("tb_appointment")
    .where({ faculty_id, date })
    .whereNotIn("status", NON_BLOCKING_STATUSES)
    .andWhere((qb: any) => {
      qb.where("time_start", "<", time_end).andWhere("time_end", ">", time_start);
    })
    .first();

  if (facultyConflict) {
    throw new Error("Selected time slot is no longer available");
  }

  const studentConflict = await db("tb_appointment")
    .where({ student_id: actorStudent.student_id, date })
    .whereNotIn("status", NON_BLOCKING_STATUSES)
    .andWhere((qb: any) => {
      qb.where("time_start", "<", time_end).andWhere("time_end", ">", time_start);
    })
    .first();

  if (studentConflict) {
    throw new Error("You already have another appointment that overlaps this time slot");
  }

  const appointment_id = uuidv4();

  await db("tb_appointment").insert({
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
