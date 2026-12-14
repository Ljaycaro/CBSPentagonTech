import db from "../../db";
import { parsePage } from "../../utils/pagination";
import { addDays, nowLocalTime, todayLocal, toDateKey } from "../../utils/date";

// --- Interfaces ---

export interface Department {
  department_id: string;
  name: string;
  abbreviation: string;
}

export interface Slot {
  time_start: string;
  time_end: string;
  time_label: string;
}

export interface NextAvailableSlot extends Slot {
  date: string;
  day_label: string;
}

export interface FacultyAttributes {
  subject_expertise?: string;
  contact_number?: string;
  [key: string]: string | undefined;
}

export interface FacultyCard {
  faculty_id: string;
  user_id: string;
  school_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  profile_photo_url: string | null;
  department: Department;
  subject_expertise: string | null;
  contact_number: string | null;
  next_available: NextAvailableSlot | null;
}

interface FacultyRow {
  faculty_id: string;
  user_id: string;
  school_id: string;
  first_name: string;
  last_name: string;
  email: string;
  profile_photo_url: string | null;
  department_id: string;
  department_name: string;
  department_abbreviation: string;
}

// --- Specific Method Return Interfaces ---

export interface ListFacultiesResponse {
  page: number;
  limit: number;
  total: number;
  filters: {
    departments: Department[];
  };
  data: FacultyCard[];
}

export interface FacultyDetailResponse {
  faculty: FacultyCard;
  attributes: FacultyAttributes;
  stats: {
    total_students_catered: number;
    total_completed_appointments: number;
    total_feedback_received: number;
  };
}

export interface FacultyAvailabilityResponse {
  faculty: FacultyCard;
  month: string;
  selected_date: string;
  slot_minutes: number;
  dates: Array<{
    date: string;
    day_label: string;
    available_slot_count: number;
  }>;
  selected_date_slots: Slot[];
}

// --- Constants & Helpers ---

const SLOT_MINUTES = 30;
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NON_BLOCKING_STATUSES = ["rejected", "cancelled"];


function formatDateOnly(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function normalizeMonth(value?: string): string {
  const raw = String(value ?? "").trim();
  if (!raw) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }
  if (!/^\d{4}-\d{2}$/.test(raw)) throw new Error("month must be in YYYY-MM format");
  return raw;
}

function normalizeDate(value: string | undefined, fieldName: string): string {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new Error(`${fieldName} must be in YYYY-MM-DD format`);
  return raw;
}

function monthRange(month: string) {
  const [year, monthValue] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthValue - 1, 1));
  const end = new Date(Date.UTC(year, monthValue, 1));
  return { start, end };
}

function timeToMinutes(value: string): number {
  const [hh, mm] = value.split(":").map((part) => parseInt(part, 10));
  return hh * 60 + mm;
}

function minutesToTime(totalMinutes: number): string {
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00`;
}

function generateSlots(start: string, end: string, slotMinutes = SLOT_MINUTES): Slot[] {
  const slots: Slot[] = [];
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

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && aEnd > bStart;
}

function formatTimeDisplay(value: string): string {
  const [hh, mm] = value.slice(0, 5).split(":").map(Number);
  const suffix = hh >= 12 ? "PM" : "AM";
  const normalizedHour = hh % 12 || 12;
  return `${normalizedHour}:${String(mm).padStart(2, "0")} ${suffix}`;
}

function formatFacultyCard(
  faculty: FacultyRow, 
  attributes: FacultyAttributes, 
  nextAvailable: NextAvailableSlot | null
): FacultyCard {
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

// --- Data Fetchers ---

async function getActorStudent(actor_user_id: string) {
  const student = await db("tb_student as s")
    .join("tb_user as u", "s.user_id", "u.user_id")
    .where("s.user_id", actor_user_id)
    .first();
  if (!student) throw new Error("Student profile not found");
  return student;
}

async function getFacultyBase(faculty_id: string): Promise<FacultyRow> {
  const faculty = await db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    .where("f.faculty_id", faculty_id)
    // deactivated (removed) faculty can't be viewed or booked
    .andWhere("u.is_active", true)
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

async function getFacultyAttributes(user_id: string): Promise<FacultyAttributes> {
  const attrs = await db("tb_user_attribute")
    .where({ user_id })
    .select("attribute_key", "attribute_value");

  const attributes: FacultyAttributes = {};
  for (const attr of attrs) {
    attributes[attr.attribute_key] = attr.attribute_value;
  }
  return attributes;
}

const NEXT_SLOT_LOOKAHEAD_DAYS = 30;

async function findNextAvailableSlot(faculty_id: string): Promise<NextAvailableSlot | null> {
  const schedules = await db("tb_available_schedule").where({ faculty_id });
  if (!schedules.length) return null;

  const today = todayLocal();
  const currentTime = nowLocalTime();
  const lastDay = addDays(today, NEXT_SLOT_LOOKAHEAD_DAYS - 1);

  // One query for the whole window instead of one query per day (up to 30 per faculty).
  const upcoming = await db("tb_appointment")
    .where({ faculty_id })
    .whereBetween("date", [today, lastDay])
    .whereNotIn("status", NON_BLOCKING_STATUSES)
    .select("date", "time_start", "time_end");

  for (let offset = 0; offset < NEXT_SLOT_LOOKAHEAD_DAYS; offset += 1) {
    // Local calendar date: toISOString() gave the UTC date, i.e. the wrong day before 08:00 in UTC+8.
    const dateStr = addDays(today, offset);
    const [y, m, d] = dateStr.split("-").map(Number);
    const weekday = WEEKDAY_LABELS[new Date(y, m - 1, d).getDay()];

    const daySchedules = schedules.filter((row) => row.available_day === weekday);
    if (!daySchedules.length) continue;

    const appointments = upcoming.filter((app) => toDateKey(app.date) === dateStr);

    for (const schedule of daySchedules) {
      const slots = generateSlots(schedule.available_time_start, schedule.available_time_end);
      for (const slot of slots) {
        // today's slots that have already started aren't "available"
        if (dateStr === today && slot.time_start <= currentTime) continue;
        const blocked = appointments.some((app) =>
          overlaps(app.time_start, app.time_end, slot.time_start, slot.time_end)
        );
        if (!blocked) {
          return {
            ...slot,
            date: dateStr,
            day_label: weekday,
            time_label: `${formatTimeDisplay(slot.time_start)}-${formatTimeDisplay(slot.time_end)}`,
          };
        }
      }
    }
  }
  return null;
}

// --- Exported Functions ---

export async function listFaculties(actor_user_id: string, q: any): Promise<ListFacultiesResponse> {
  await getActorStudent(actor_user_id);
  const { page, limit, offset } = parsePage(q);
  const search = String(q?.search ?? "").trim();

  const base = db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    // deactivated (removed) faculty shouldn't be offered to students
    .where("u.is_active", true);

  if (q?.department_id) base.where("d.department_id", q.department_id);
  if (search) {
    base.andWhere((qb) => {
      qb.where("u.first_name", "like", `%${search}%`)
        .orWhere("u.last_name", "like", `%${search}%`)
        .orWhere("d.name", "like", `%${search}%`);
    });
  }

  const [countRow, rows, departments] = await Promise.all([
    base.clone().count<{ total: string | number }>({ total: "*" }).first(),
    base.clone()
      .select("f.faculty_id", "f.user_id", "f.department_id", "u.school_id", "u.first_name", "u.last_name", "u.email", "u.profile_photo_url", "d.name as department_name", "d.abbreviation as department_abbreviation")
      .limit(limit).offset(offset).orderBy("u.last_name", "asc"),
    db("tb_department").select("department_id", "name", "abbreviation").orderBy("abbreviation", "asc") as Promise<Department[]>,
  ]);

  const data = await Promise.all(
    (rows as FacultyRow[]).map(async (row) => {
      const [attrs, next] = await Promise.all([getFacultyAttributes(row.user_id), findNextAvailableSlot(row.faculty_id)]);
      return formatFacultyCard(row, attrs, next);
    })
  );

  return { page, limit, total: Number(countRow?.total ?? 0), filters: { departments }, data };
}

export async function getFacultyDetail(actor_user_id: string, faculty_id: string): Promise<FacultyDetailResponse> {
  await getActorStudent(actor_user_id);
  const faculty = await getFacultyBase(faculty_id);
  const [attributes, nextAvailable, stats] = await Promise.all([
    getFacultyAttributes(faculty.user_id),
    findNextAvailableSlot(faculty_id),
    Promise.all([
      db("tb_appointment").where({ faculty_id }).countDistinct<{ total: string | number }>("student_id as total").first(),
      db("tb_appointment").where({ faculty_id }).whereIn("status", ["completed", "finished"]).count<{ total: string | number }>({ total: "*" }).first(),
      db("tb_feedback as f").join("tb_faculty as fac", "f.receiver_id", "fac.user_id").where("fac.faculty_id", faculty_id).count<{ total: string | number }>({ total: "*" }).first(),
    ])
  ]);

  return {
    faculty: formatFacultyCard(faculty, attributes, nextAvailable),
    attributes,
    stats: {
      total_students_catered: Number(stats[0]?.total ?? 0),
      total_completed_appointments: Number(stats[1]?.total ?? 0),
      total_feedback_received: Number(stats[2]?.total ?? 0),
    },
  };
}

export async function getFacultyAvailability(
  actor_user_id: string, 
  faculty_id: string, 
  q: any
): Promise<FacultyAvailabilityResponse> {
  await getActorStudent(actor_user_id);
  const faculty = await getFacultyBase(faculty_id);
  const attributes = await getFacultyAttributes(faculty.user_id);
  
  // Logic: If no month is supplied, normalizeMonth defaults to current YYYY-MM
  const month = normalizeMonth(q?.month);
  const { start, end } = monthRange(month);
  const selectedDateInput = normalizeDate(q?.date, "date");
  const schedules = await db("tb_available_schedule").where({ faculty_id });

  const monthDates: Array<{ date: string; day_label: string; available_slot_count: number; slots: Slot[] }> = [];
  // Local date/time (formatDateOnly(new Date()) returned the UTC date).
  const today = todayLocal();
  const currentTime = nowLocalTime();

  for (let cursor = new Date(start); cursor < end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const dateStr = formatDateOnly(cursor);
    
    // Skip past days
    if (dateStr < today) continue;

    const weekday = WEEKDAY_LABELS[cursor.getUTCDay()];
    const daySchedules = schedules.filter((s) => s.available_day === weekday);
    if (!daySchedules.length) continue;

    const appointments = await db("tb_appointment")
      .where({ faculty_id, date: dateStr })
      .whereNotIn("status", NON_BLOCKING_STATUSES);

    const slots = daySchedules
      .flatMap((s) => generateSlots(s.available_time_start, s.available_time_end))
      .filter((slot) => {
        // Filter out slots that have already passed if the date is today
        if (dateStr === today && slot.time_start <= currentTime) return false;
        
        // Filter out overlapping appointments
        return !appointments.some((app) => 
          overlaps(app.time_start, app.time_end, slot.time_start, slot.time_end)
        );
      })
      .map((slot) => ({
        ...slot,
        time_label: `${formatTimeDisplay(slot.time_start)}-${formatTimeDisplay(slot.time_end)}`,
      }));

    if (slots.length > 0) {
      monthDates.push({ 
        date: dateStr, 
        day_label: weekday, 
        available_slot_count: slots.length, 
        slots 
      });
    }
  }

  // Determine selected_date: 
  // 1. Use input if valid and exists in our available dates
  // 2. Otherwise, use the first date that actually has available slots
  // 3. Fallback to the start of the month
  const firstAvailableDate = monthDates[0]?.date;
  const selected_date = (selectedDateInput && monthDates.some((d) => d.date === selectedDateInput))
    ? selectedDateInput 
    : (firstAvailableDate ?? `${month}-01`);

  const selected = monthDates.find((d) => d.date === selected_date);

  return {
    faculty: formatFacultyCard(faculty, attributes, await findNextAvailableSlot(faculty_id)),
    month,
    selected_date,
    slot_minutes: SLOT_MINUTES,
    dates: monthDates.map(({ slots, ...rest }) => rest),
    // This will now return all available slots for the selected (or first available) day
    selected_date_slots: selected?.slots ?? [],
  };
}