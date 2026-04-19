import db from "../../db";

const SLOT_MINUTES = 30;
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NON_BLOCKING_STATUSES = ["rejected", "cancelled"];

function parsePage(q: any) {
  const page = Math.max(1, parseInt(q?.page ?? "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(q?.limit ?? "20", 10)));
  return { page, limit, offset: (page - 1) * limit };
}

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

function normalizeTime(value: string | undefined, fieldName: string) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
  if (!match) throw new Error(`${fieldName} must be in HH:mm or HH:mm:ss format`);

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3] ?? "00");
  if (hours > 23 || minutes > 59 || seconds > 59) throw new Error(`${fieldName} is invalid`);

  return `${match[1]}:${match[2]}:${String(seconds).padStart(2, "0")}`;
}

function monthRange(month: string) {
  const [year, monthValue] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthValue - 1, 1));
  const end = new Date(Date.UTC(year, monthValue, 1));

  return {
    start,
    end,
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
      time_label: `${time_start.slice(0, 5)}-${time_end.slice(0, 5)}`,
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
      "u.first_name",
      "u.last_name",
      "u.school_id",
      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    )
    .first();

  if (!student) throw new Error("Student profile not found");
  return student;
}

async function getFacultyBase(faculty_id: string) {
  const faculty = await db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    .where("f.faculty_id", faculty_id)
    .select(
      "f.faculty_id",
      "f.user_id",
      "f.department_id",
      "u.school_id",
      "u.first_name",
      "u.last_name",
      "u.email",
      "u.profile_photo_url",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    )
    .first();

  if (!faculty) throw new Error("Faculty not found");
  return faculty;
}

async function getFacultyAttributes(user_id: string) {
  const attrs = await db("tb_user_attribute")
    .where({ user_id })
    .select("attribute_key", "attribute_value");

  const attributes: Record<string, string> = {};
  for (const attr of attrs as any[]) attributes[attr.attribute_key] = attr.attribute_value;
  return attributes;
}

async function getFacultySchedules(faculty_id: string) {
  return db("tb_available_schedule")
    .where({ faculty_id })
    .select(
      "available_schedule_id",
      "faculty_id",
      "available_day",
      "available_time_start",
      "available_time_end"
    );
}

async function findNextAvailableSlot(faculty_id: string) {
  const schedules = await getFacultySchedules(faculty_id);
  if (!schedules.length) return null;

  const today = new Date();

  for (let offset = 0; offset < 30; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    const dateStr = formatDateOnly(date);
    const weekday = WEEKDAY_LABELS[date.getDay()];
    const daySchedules = (schedules as any[]).filter((row) => row.available_day === weekday);
    if (!daySchedules.length) continue;

    const appointments = await db("tb_appointment")
      .where({ faculty_id, date: dateStr })
      .whereNotIn("status", NON_BLOCKING_STATUSES)
      .select("time_start", "time_end");

    for (const schedule of daySchedules) {
      const slots = generateSlots(schedule.available_time_start, schedule.available_time_end);
      for (const slot of slots) {
        const blocked = (appointments as any[]).some((appointment) =>
          overlaps(appointment.time_start, appointment.time_end, slot.time_start, slot.time_end)
        );
        if (!blocked) {
          return {
            date: dateStr,
            day_label: weekday,
            time_start: slot.time_start,
            time_end: slot.time_end,
            time_label: `${formatTimeDisplay(slot.time_start)}-${formatTimeDisplay(slot.time_end)}`,
          };
        }
      }
    }
  }

  return null;
}

function formatFacultyCard(faculty: any, attributes: Record<string, string>, nextAvailable: any) {
  return {
    faculty_id: faculty.faculty_id,
    user_id: faculty.user_id,
    school_id: faculty.school_id,
    first_name: faculty.first_name,
    last_name: faculty.last_name,
    full_name: `${faculty.first_name} ${faculty.last_name}`,
    email: faculty.email,
    profile_photo_url: faculty.profile_photo_url,
    department: {
      department_id: faculty.department_id,
      name: faculty.department_name,
      abbreviation: faculty.department_abbreviation,
    },
    subject_expertise: attributes.subject_expertise ?? null,
    contact_number: attributes.contact_number ?? null,
    next_available: nextAvailable,
  };
}

export async function listFaculties(actor_user_id: string, q: any) {
  await getActorStudent(actor_user_id);
  const { page, limit, offset } = parsePage(q);
  const search = String(q?.search ?? "").trim();
  const department_id = String(q?.department_id ?? "").trim();
  const department_abbreviation = String(q?.department ?? q?.department_abbreviation ?? "").trim();

  const base = db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    .select(
      "f.faculty_id",
      "f.user_id",
      "f.department_id",
      "u.school_id",
      "u.first_name",
      "u.last_name",
      "u.email",
      "u.profile_photo_url",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    );

  if (department_id) {
    base.andWhere("d.department_id", department_id);
  }

  if (department_abbreviation) {
    base.andWhere("d.abbreviation", department_abbreviation);
  }

  if (search) {
    base.andWhere((qb: any) => {
      qb.where("u.first_name", "like", `%${search}%`)
        .orWhere("u.last_name", "like", `%${search}%`)
        .orWhere("u.email", "like", `%${search}%`)
        .orWhere("d.name", "like", `%${search}%`)
        .orWhere("d.abbreviation", "like", `%${search}%`);
    });
  }

  base.orderBy("u.last_name", "asc").orderBy("u.first_name", "asc");

  const [countRow, rows, departments] = await Promise.all([
    base.clone().clearSelect().clearOrder().count<{ total: any }>({ total: "*" }).first(),
    base.clone().limit(limit).offset(offset),
    db("tb_department")
      .select("department_id", "name", "abbreviation")
      .orderBy("abbreviation", "asc"),
  ]);

  const data = await Promise.all(
    (rows as any[]).map(async (row) => {
      const attributes = await getFacultyAttributes(row.user_id);
      const nextAvailable = await findNextAvailableSlot(row.faculty_id);
      return formatFacultyCard(row, attributes, nextAvailable);
    })
  );

  return {
    page,
    limit,
    total: Number(countRow?.total ?? 0),
    filters: {
      departments,
    },
    data,
  };
}

export async function getFacultyDetail(actor_user_id: string, faculty_id: string) {
  await getActorStudent(actor_user_id);
  const faculty = await getFacultyBase(faculty_id);
  const attributes = await getFacultyAttributes(faculty.user_id);
  const nextAvailable = await findNextAvailableSlot(faculty_id);

  const [studentsRow, completedRow, feedbackRow] = await Promise.all([
    db("tb_appointment")
      .where({ faculty_id })
      .countDistinct<{ total: any }>("student_id as total")
      .first(),
    db("tb_appointment")
      .where({ faculty_id })
      .whereIn("status", ["completed", "finished"])
      .count<{ total: any }>({ total: "*" })
      .first(),
    db("tb_feedback as f")
      .join("tb_faculty as fac", "f.receiver_id", "fac.user_id")
      .where("fac.faculty_id", faculty_id)
      .count<{ total: any }>({ total: "*" })
      .first(),
  ]);

  return {
    faculty: formatFacultyCard(faculty, attributes, nextAvailable),
    attributes,
    stats: {
      total_students_catered: Number(studentsRow?.total ?? 0),
      total_completed_appointments: Number(completedRow?.total ?? 0),
      total_feedback_received: Number(feedbackRow?.total ?? 0),
    },
  };
}

export async function getFacultyAvailability(actor_user_id: string, faculty_id: string, q: any) {
  await getActorStudent(actor_user_id);
  const faculty = await getFacultyBase(faculty_id);
  const attributes = await getFacultyAttributes(faculty.user_id);
  const month = normalizeMonth(q?.month);
  const { start, end } = monthRange(month);
  const selectedDateInput = normalizeDate(q?.date, "date");
  const schedules = await getFacultySchedules(faculty_id);

  const monthDates: Array<{ date: string; day_label: string; available_slot_count: number; slots: any[] }> = [];
  const today = formatDateOnly(new Date());
  const currentTime = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}:00`;

  for (let cursor = new Date(start); cursor < end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const dateStr = formatDateOnly(cursor);
    if (dateStr < today) continue;

    const weekday = WEEKDAY_LABELS[cursor.getUTCDay()];
    const daySchedules = (schedules as any[]).filter((row) => row.available_day === weekday);
    if (!daySchedules.length) continue;

    const appointments = await db("tb_appointment")
      .where({ faculty_id, date: dateStr })
      .whereNotIn("status", NON_BLOCKING_STATUSES)
      .select("time_start", "time_end");

    const slots = daySchedules
      .flatMap((schedule) => generateSlots(schedule.available_time_start, schedule.available_time_end))
      .filter((slot) => {
        if (dateStr === today && slot.time_start <= currentTime) return false;
        return !(appointments as any[]).some((appointment) =>
          overlaps(appointment.time_start, appointment.time_end, slot.time_start, slot.time_end)
        );
      })
      .map((slot) => ({
        ...slot,
        time_label: `${formatTimeDisplay(slot.time_start)}-${formatTimeDisplay(slot.time_end)}`,
      }));

    if (!slots.length) continue;

    monthDates.push({
      date: dateStr,
      day_label: weekday,
      available_slot_count: slots.length,
      slots,
    });
  }

  const selected_date =
    selectedDateInput && monthDates.some((entry) => entry.date === selectedDateInput)
      ? selectedDateInput
      : monthDates[0]?.date ?? `${month}-01`;

  const selected = monthDates.find((entry) => entry.date === selected_date);

  return {
    faculty: formatFacultyCard(faculty, attributes, await findNextAvailableSlot(faculty_id)),
    month,
    selected_date,
    slot_minutes: SLOT_MINUTES,
    dates: monthDates.map((entry) => ({
      date: entry.date,
      day_label: entry.day_label,
      available_slot_count: entry.available_slot_count,
    })),
    selected_date_slots: selected?.slots ?? [],
  };
}
