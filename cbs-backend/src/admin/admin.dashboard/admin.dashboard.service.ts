import db from "../../db";
import { toDateKey } from "../../utils/date";
import { getActorContext } from "../../auth/auth.middleware";
import { parseDate, parseMonth } from "../../utils/pagination";

function monthRange(month?: string) {
  // month = "YYYY-MM"
  // if not provided, use current month
  const now = new Date();
  const y = month ? parseInt(month.slice(0, 4), 10) : now.getFullYear();
  const m = month ? parseInt(month.slice(5, 7), 10) - 1 : now.getMonth();

  const start = new Date(y, m, 1);
  const end = new Date(y, m + 1, 1); // exclusive

  return { start, end, labelMonth: `${y}-${String(m + 1).padStart(2, "0")}` };
}
export async function getDashboard(actor_user_id: string, rawMonth?: string) {
  const month = parseMonth(rawMonth); // rejects malformed input that used to produce NaN dates
  const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);
  const { start, end, labelMonth } = monthRange(month);

  // -----------------------
  // KPI 1: total students
  // -----------------------
  const studentQ = db("tb_student as s")
    .join("tb_user as u", "s.user_id", "u.user_id");

  // department scope for faculty_admin via course -> department
  if (!isSystemAdmin) {
    studentQ
      .join("tb_course as c", "s.course_id", "c.course_id")
      .where("c.department_id", actorDept!);
  }

  const totalStudentsRow = await studentQ.countDistinct<{ count: any }>("s.student_id as count").first();
  const total_students = Number(totalStudentsRow?.count ?? 0);

  // -----------------------
  // KPI 2: total bookings (appointments)
  // -----------------------
  const bookingQ = db("tb_appointment as a");

  if (!isSystemAdmin) {
    // appointments are scoped by faculty department
    bookingQ
      .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
      .where("f.department_id", actorDept!);
  }

  const totalBookingsRow = await bookingQ.count<{ count: any }>("a.appointment_id as count").first();
  const total_bookings = Number(totalBookingsRow?.count ?? 0);

  // -----------------------
  // KPI 3: total faculties
  // -----------------------
  const facultyQ = db("tb_faculty as f");
  if (!isSystemAdmin) facultyQ.where("f.department_id", actorDept!);

  const totalFacRow = await facultyQ.count<{ count: any }>("f.faculty_id as count").first();
  const total_faculties = Number(totalFacRow?.count ?? 0);

  // -----------------------
  // KPI 4: total admins (system_admin + faculty_admin)
  // -----------------------
  // Count distinct users who belong to either group
  const adminQ = db("tb_user_group as ug")
    .join("tb_group as g", "ug.group_id", "g.group_id")
    .whereIn("g.name", ["system_admin", "faculty_admin"]);

  if (!isSystemAdmin) {
    // for faculty_admin dashboard, count admins in same dept:
    // faculty_admin users are faculty, so join tb_faculty
    adminQ
      .join("tb_faculty as f", "ug.user_id", "f.user_id")
      .where("f.department_id", actorDept!);
  }

  const totalAdminsRow = await adminQ.countDistinct<{ count: any }>("ug.user_id as count").first();
  const total_admins = Number(totalAdminsRow?.count ?? 0);

  // -----------------------
  // Chart: bookings per week in selected month
  // -----------------------
  // We’ll return 5 buckets: Week 1..Week 5 based on day-of-month ranges.
  // (Simple, consistent with our UI.)
  const chartQ = db("tb_appointment as a")
    .where("a.date", ">=", start)
    .andWhere("a.date", "<", end);

  if (!isSystemAdmin) {
    chartQ
      .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
      .where("f.department_id", actorDept!);
  }

  // bucket by week-of-month using DAY(date)
  const chartRows: { week_of_month: number; count: any }[] = await chartQ
    .select(
      db.raw(
        `CASE
          WHEN DAY(a.date) BETWEEN 1 AND 7 THEN 1
          WHEN DAY(a.date) BETWEEN 8 AND 14 THEN 2
          WHEN DAY(a.date) BETWEEN 15 AND 21 THEN 3
          WHEN DAY(a.date) BETWEEN 22 AND 28 THEN 4
          ELSE 5
        END AS week_of_month`
      )
    )
    .count<{ week_of_month: number; count: any }>("a.appointment_id as count")
    .groupBy("week_of_month");

  const weekMap = new Map<number, number>();
  for (const r of chartRows) weekMap.set(Number(r.week_of_month), Number(r.count));

  const labels = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
  const values = [1, 2, 3, 4, 5].map((w) => weekMap.get(w) ?? 0);

  // -----------------------
  // Recent bookings table
  // -----------------------
  const recentQ = db("tb_appointment as a")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_user as su", "s.user_id", "su.user_id")
    .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
    .join("tb_user as fu", "f.user_id", "fu.user_id")
    .select(
      "a.appointment_id",
      "a.date",
      "a.time_start",
      "a.time_end",
      "a.status",
      "a.priority",
      "su.first_name as student_first_name",
      "su.last_name as student_last_name",
      "fu.first_name as faculty_first_name",
      "fu.last_name as faculty_last_name"
    )
    .orderBy([{ column: "a.date", order: "desc" }, { column: "a.time_start", order: "desc" }])
    .limit(10);

  if (!isSystemAdmin) {
    recentQ.where("f.department_id", actorDept!);
  }

  const recent_bookings = await recentQ;

  return {
    month: labelMonth,
    kpis: { total_students, total_bookings, total_faculties, total_admins },
    chart: { labels, values },
    recent_bookings,
  };
}

const RECENT_LIMIT = 50;

/** Pre-aggregated data for the Analytics page, so the browser never downloads every booking. */
export async function getAnalytics(actor_user_id: string, q: { start_date?: string; end_date?: string }) {
  const startDate = parseDate(q?.start_date);
  const endDate = parseDate(q?.end_date);
  const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);

  // Same scope as GET /admin/bookings: faculty_admin is limited by the student's department.
  const base = db("tb_appointment as a")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_course as c", "s.course_id", "c.course_id");
  if (!isSystemAdmin) base.where("c.department_id", actorDept!);
  if (startDate) base.where("a.date", ">=", startDate);
  if (endDate) base.where("a.date", "<=", endDate);

  const facultyQ = db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .where("u.is_active", true);
  if (!isSystemAdmin) facultyQ.where("f.department_id", actorDept!);

  const [countRows, recent, facultyRow] = await Promise.all([
    base.clone().select("a.date", "a.priority").count({ count: "*" }).groupBy("a.date", "a.priority").orderBy("a.date", "asc"),
    base
      .clone()
      .join("tb_user as su", "s.user_id", "su.user_id")
      .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
      .join("tb_user as fu", "f.user_id", "fu.user_id")
      .select(
        "a.appointment_id",
        "a.date",
        "a.time_start",
        "a.status",
        "a.priority",
        "a.topic",
        db.raw("CONCAT(su.first_name, ' ', su.last_name) as student_name"),
        db.raw("CONCAT(fu.first_name, ' ', fu.last_name) as faculty_name")
      )
      .orderBy([{ column: "a.date", order: "desc" }, { column: "a.time_start", order: "desc" }])
      .limit(RECENT_LIMIT),
    facultyQ.count<{ count: any }>("f.faculty_id as count").first(),
  ]);

  // one entry per date, oldest first
  const days = new Map<string, { date: string; high: number; medium: number; low: number }>();
  for (const row of countRows as any[]) {
    const date = toDateKey(row.date);
    const day = days.get(date) ?? { date, high: 0, medium: 0, low: 0 };
    const priority = String(row.priority).toLowerCase();
    day[priority === "high" || priority === "medium" ? priority : "low"] += Number(row.count);
    days.set(date, day);
  }

  return {
    total_faculty: Number(facultyRow?.count ?? 0),
    days: [...days.values()],
    recent_bookings: recent,
  };
}
