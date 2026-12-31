import db from "../../db";
import { getActorContext, isOutsideScope } from "../../auth/auth.middleware";
import { parseDate, parseMonth, parsePage } from "../../utils/pagination";
import { addDays, toDateKey } from "../../utils/date";
import { badRequest, forbidden, HttpError, notFound } from "../../utils/http-error";

const ALLOWED_STATUS = new Set([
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
// These free their slot; every other status holds it.
const NON_BLOCKING_STATUSES = ["rejected", "cancelled"];

export async function listBookings(actor: any, q: any) {
  // limit defaults to 64 and is capped at 64 (calendar views fetch a whole month)
  const { page, limit, offset } = parsePage(q, { defaultLimit: 64, maxLimit: 64 });
  const date = parseDate(q?.date); // YYYY-MM-DD

  const search = String(q?.search ?? "").trim();
  const status = q?.status ? String(q.status).trim().toLowerCase() : "";
  const priority = q?.priority ? String(q.priority).trim().toLowerCase() : ""; // low|medium|high (supports legacy urgent|normal)
  const sort = String(q?.sort ?? "latest").toLowerCase(); // az|za|latest|oldest
  const month = parseMonth(q?.month); // YYYY-MM

  const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorContext(actor.user_id);

  // Build base query (joins for names and dept scope)
  const base = db("tb_appointment as a")
    // student
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_user as su", "s.user_id", "su.user_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .join("tb_department as d", "c.department_id", "d.department_id")
    // faculty
    .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
    .join("tb_user as fu", "f.user_id", "fu.user_id")
    .select(
      "a.appointment_id",
      "a.date",
      "a.time_start",
      "a.time_end",
      "a.status",
      "a.priority",
      "a.topic",

      "s.student_id",
      "su.first_name as student_first_name",
      "su.last_name as student_last_name",
      "su.profile_photo_url as student_photo",

      "f.faculty_id",
      "fu.first_name as faculty_first_name",
      "fu.last_name as faculty_last_name",
      "fu.profile_photo_url as faculty_photo",

      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbrev"
    );

  // Scope: faculty_admin sees only their dept (via student department)
  if (isFacultyAdmin && !isSystemAdmin) {
    base.where("d.department_id", actorDept as string);
  }

  // Filters
  if (status) {
    if (!ALLOWED_STATUS.has(status)) throw badRequest("Invalid status filter");
    base.andWhere("a.status", status);
  }

  if (priority) {
    if (["low", "medium", "high"].includes(priority)) {
      base.andWhere("a.priority", priority);
    } else if (priority === "urgent") {
      base.andWhere("a.priority", "high");
    } else if (priority === "normal") {
      base.andWhere("a.priority", "medium");
    } else {
      throw badRequest("Invalid priority filter (use low|medium|high)");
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
    base.andWhere((qb: any) => {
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
  } else if (sort === "za") {
    base.orderBy("su.last_name", "desc").orderBy("su.first_name", "desc");
  } else if (sort === "oldest") {
    base.orderBy("a.date", "asc").orderBy("a.time_start", "asc");
  } else {
    base.orderBy("a.date", "desc").orderBy("a.time_start", "desc"); // latest default
  }

  // Total count + page results
  const countQ = base.clone().clearSelect().clearOrder().count<{ total: any }>({ total: "*" }).first();
  const dataQ = base.clone().limit(limit).offset(offset);

  const [countRow, data] = await Promise.all([countQ, dataQ]);

  // Transform into UI-friendly fields
  const formatted = data.map((r: any) => ({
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
    priority_level:
      r.priority === "high" ? "High" : r.priority === "medium" ? "Medium" : "Low",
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

export async function listPriorities(actor: any, q: any) {
  const startDay = parseDate(q?.start_date);
  if (!startDay) throw badRequest("start_date query parameter is required");

  // Validate and cap the number of days (default 7, max 42)
  const numberOfDays = Math.min(Math.max(1, parseInt(String(q?.number_of_days ?? ""), 10) || 7), 42);

  const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorContext(actor.user_id);

  // Calculate the end date for the query range.
  // Done on YYYY-MM-DD strings: toISOString() shifted every day back by one in UTC+8.
  const endDateStr = addDays(startDay, numberOfDays - 1);

  // 1. Build Query
  const query = db("tb_appointment as a")
    .select("a.date")
    .count("a.priority as count")
    .select("a.priority")
    // Join to filter by department if necessary
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .whereBetween("a.date", [startDay, endDateStr]);

  // 2. Apply Scope
  if (isFacultyAdmin && !isSystemAdmin) {
    query.andWhere("c.department_id", actorDept as string);
  }

  // 3. Group and Execute
  const results = await query
    .groupBy("a.date", "a.priority")
    .orderBy("a.date", "asc");

  // 4. Format for UI/Charts
  // We initialize a map to ensure every day in the range exists, even if counts are 0
  const statsMap: Record<string, any> = {};
  
  for (let i = 0; i < numberOfDays; i++) {
    const dateStr = addDays(startDay, i);

    statsMap[dateStr] = {
      date: dateStr,
      high: 0,
      medium: 0,
      low: 0,
      total: 0
    };
  }

  // Fill map with DB results
  results.forEach((row: any) => {
    const dateStr = toDateKey(row.date);

    if (statsMap[dateStr]) {
      const priority = String(row.priority).toLowerCase();
      const count = Number(row.count);
      
      if (priority === 'high') statsMap[dateStr].high = count;
      else if (priority === 'medium') statsMap[dateStr].medium = count;
      else if (priority === 'low') statsMap[dateStr].low = count;
      
      statsMap[dateStr].total += count;
    }
  });

  return {
    start_day: startDay,
    end_day: endDateStr,
    days: Object.values(statsMap)
  };
}

export async function updateBookingStatus(
  actor: any,
  appointment_id: string,
  body: { status: string; notes?: string | null }
) {
  const status = String(body?.status ?? "").trim().toLowerCase();
  if (!ALLOWED_STATUS.has(status)) throw badRequest("Invalid status");

  const ctx = await getActorContext(actor.user_id);

  // Look the booking up for everyone (not only faculty_admin) so a missing
  // appointment returns 404 instead of a false "success".
  const row = await db("tb_appointment as a")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .where("a.appointment_id", appointment_id)
    .select("c.department_id", "a.faculty_id", "a.student_id")
    .first();

  if (!row) throw notFound("Appointment not found");
  // faculty_admin may only manage bookings within their department
  if (isOutsideScope(ctx, row.department_id)) throw forbidden();

  // Only overwrite notes when the caller actually sent them.
  const update: Record<string, unknown> = { status, updated_at: new Date() };
  if (body?.notes !== undefined) update.notes = body.notes;

  // Same locks, in the same order, as bookAppointment(), so a slot can't be
  // booked by someone else while a cancelled booking is being restored to it.
  await db.transaction(async (trx) => {
    await trx("tb_faculty").where({ faculty_id: row.faculty_id }).forUpdate().first();
    await trx("tb_student").where({ student_id: row.student_id }).forUpdate().first();

    const current = await trx("tb_appointment").where({ appointment_id }).first();
    if (!current) throw notFound("Appointment not found");

    const reclaimsSlot =
      NON_BLOCKING_STATUSES.includes(String(current.status).toLowerCase()) &&
      !NON_BLOCKING_STATUSES.includes(status);

    if (reclaimsSlot) {
      const conflict = await trx("tb_appointment")
        .where({ date: current.date })
        .whereNot({ appointment_id })
        .whereNotIn("status", NON_BLOCKING_STATUSES)
        .andWhere("time_start", "<", current.time_end)
        .andWhere("time_end", ">", current.time_start)
        .andWhere((qb) => {
          qb.where({ faculty_id: current.faculty_id }).orWhere({ student_id: current.student_id });
        })
        .first();

      if (conflict) {
        throw new HttpError(
          409,
          conflict.faculty_id === current.faculty_id
            ? "This time slot has been taken by another appointment"
            : "The student already has another appointment that overlaps this time slot"
        );
      }
    }

    await trx("tb_appointment").where({ appointment_id }).update(update);
  });

  return { success: true, appointment_id, status };
}
