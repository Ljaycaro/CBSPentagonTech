import db from "../../db";
import { getActorContext } from "../../auth/auth.middleware";
import { addDays, toDateKey, todayLocal } from "../../utils/date";
import { badRequest, HttpError } from "../../utils/http-error";
import { parseDate } from "../../utils/pagination";

export interface PreviewBody {
  start_date?: string;
  end_date?: string;
  /** "requested" keeps each requested time when it can; "earliest" packs by priority */
  mode?: "requested" | "earliest";
}

const SCHEDULER_URL = process.env.SCHEDULER_URL || "http://127.0.0.1:8000";
const MAX_DAYS = 42;
const MAX_REQUESTS = 200;
// the solver numbers days from Monday
const DAY_NUMBER: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
const PRIORITY: Record<string, string> = { high: "high", urgent: "high", medium: "medium", normal: "medium", low: "low" };

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export async function previewSchedule(actor_user_id: string, body: PreviewBody = {}) {
  // planning starts tomorrow at the earliest, so no slot in the past can be proposed
  const tomorrow = addDays(todayLocal(), 1);
  const startDate = parseDate(body?.start_date) ?? tomorrow;
  const endDate = parseDate(body?.end_date) ?? addDays(startDate, 13);
  const mode = body?.mode === "earliest" ? "earliest" : "requested";

  if (startDate < tomorrow) throw badRequest("start_date must be after today");
  if (endDate < startDate) throw badRequest("end_date must be on or after start_date");
  if (endDate > addDays(startDate, MAX_DAYS - 1)) throw badRequest(`Choose a range of at most ${MAX_DAYS} days`);

  const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);

  const pendingQ = db("tb_appointment as a")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .join("tb_user as su", "s.user_id", "su.user_id")
    .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
    .join("tb_user as fu", "f.user_id", "fu.user_id")
    .where("a.status", "pending")
    .whereBetween("a.date", [startDate, endDate])
    .select(
      "a.appointment_id", "a.faculty_id", "a.student_id", "a.date", "a.time_start", "a.time_end", "a.priority", "a.topic",
      db.raw("CONCAT(su.first_name, ' ', su.last_name) as student_name"),
      db.raw("CONCAT(fu.first_name, ' ', fu.last_name) as faculty_name")
    )
    .orderBy([{ column: "a.date" }, { column: "a.time_start" }]);
  if (!isSystemAdmin) pendingQ.where("c.department_id", actorDept!);

  const pending: any[] = await pendingQ;
  if (pending.length > MAX_REQUESTS) {
    throw badRequest(`${pending.length} pending requests in this range. Choose a shorter one (limit ${MAX_REQUESTS}).`);
  }

  const range = { start_date: startDate, end_date: endDate, mode };
  if (!pending.length) return { ...range, proposals: [], unscheduled: [], search_complete: true };

  const pendingIds = pending.map((p) => p.appointment_id);
  const [availability, booked] = await Promise.all([
    db("tb_available_schedule").whereIn("faculty_id", [...new Set(pending.map((p) => p.faculty_id))]),
    // everything else that holds a slot, whatever the department
    db("tb_appointment")
      .whereBetween("date", [startDate, endDate])
      .whereNotIn("status", ["cancelled", "rejected"])
      .whereNotIn("appointment_id", pendingIds),
  ]);

  const payload = {
    planning_start_date: startDate,
    planning_end_date: endDate,
    approved_requests: pending.map((p) => ({
      request_id: p.appointment_id,
      faculty_id: p.faculty_id,
      student_id: p.student_id,
      earliest_date: startDate,
      latest_date: endDate,
      duration_minutes: minutes(p.time_end) - minutes(p.time_start),
      priority: PRIORITY[String(p.priority).toLowerCase()] ?? "medium",
      ...(mode === "requested" ? { preferred_dates: [toDateKey(p.date)], preferred_time: p.time_start } : {}),
    })),
    faculty_availability: availability
      .filter((a: any) => a.available_day in DAY_NUMBER)
      .map((a: any) => ({
        faculty_id: a.faculty_id,
        day_of_week: DAY_NUMBER[a.available_day],
        start_time: a.available_time_start,
        end_time: a.available_time_end,
      })),
    existing_appointments: booked.map((b: any) => ({
      appointment_id: b.appointment_id,
      faculty_id: b.faculty_id,
      student_id: b.student_id,
      date: toDateKey(b.date),
      time_start: b.time_start,
      time_end: b.time_end,
      status: b.status,
    })),
  };

  let response: Response;
  try {
    response = await fetch(`${SCHEDULER_URL}/schedule/arrange-approved-appointments`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new HttpError(503, "The scheduler service is not running. Start it on port 8000 and try again.");
  }
  if (!response.ok) throw new HttpError(502, `The scheduler service returned an error (${response.status}).`);

  const result: any = await response.json();
  const byId = new Map(pending.map((p) => [p.appointment_id, p]));
  const describe = (id: string) => {
    const p = byId.get(id);
    return {
      appointment_id: id,
      student_name: p.student_name,
      faculty_name: p.faculty_name,
      topic: p.topic,
      requested_date: toDateKey(p.date),
      requested_time: p.time_start,
    };
  };

  return {
    ...range,
    search_complete: result.search_complete,
    proposals: result.proposals.map((x: any) => ({
      ...describe(x.request_id),
      priority: x.priority,
      date: x.date,
      time_start: x.time_start,
      time_end: x.time_end,
      explanation: x.explanation,
    })),
    unscheduled: result.unscheduled.map((x: any) => ({ ...describe(x.request_id), priority: x.priority, reason: x.reason })),
  };
}
