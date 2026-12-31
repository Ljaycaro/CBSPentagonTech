import db from "../../db";
import { AppointmentFeedback } from "../../dto/feedbackDto";
import { getActorContext, isOutsideScope } from "../../auth/auth.middleware";
import { parseDate, parsePage } from "../../utils/pagination";
import { badRequest, forbidden, notFound } from "../../utils/http-error";

export async function listFeedbacks(actor: any, q: any) {
  // The old code defaulted to 64 but capped at 50, so the default silently became 50.
  const { page, limit, offset } = parsePage(q, { defaultLimit: 64, maxLimit: 64 });
  const date = parseDate(q?.date); // YYYY-MM-DD
  const startDate = parseDate(q?.start_date);
  const endDate = parseDate(q?.end_date);
  const search = String(q?.search ?? "").trim();
  const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorContext(actor.user_id);

  const base = db("tb_feedback as f")
    .join("tb_appointment as a", "f.appointment_id", "a.appointment_id")
    // Student side (Required)
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_user as su", "s.user_id", "su.user_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .join("tb_department as d", "c.department_id", "d.department_id")
    // Faculty side (Changed to leftJoin to prevent filtering out unassigned feedback)
    .leftJoin("tb_faculty as fac", "a.faculty_id", "fac.faculty_id")
    .leftJoin("tb_user as fu", "fac.user_id", "fu.user_id")
    .select(
      "f.feedback_id",
      "f.feedback_text",
      db.raw("DATE_FORMAT(f.date_given, '%Y-%m-%d') as date_given"),
      "a.appointment_id",
      "a.status as appointment_status",
      "a.date as appointment_date",
      "a.time_start",
      "a.time_end",
      "a.priority",
      "s.student_id",
      "su.user_id as student_user_id",
      "su.first_name as student_first_name",
      "su.last_name as student_last_name",
      "su.profile_photo_url as student_photo",
      "c.course_id",
      "c.name as course_name",
      "c.abbreviation as course_abbrev",
      "s.year_level",
      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbrev",
      "fac.faculty_id",
      "fu.first_name as faculty_first_name",
      "fu.last_name as faculty_last_name"
    );

  // Dynamic column check
  const hasVisible = await db.schema.hasColumn("tb_feedback", "is_visible");
  if (hasVisible) {
    base.select("f.is_visible");
  }

  // Row-level Security: Filter by Dept if Faculty Admin
  if (isFacultyAdmin && !isSystemAdmin) {
    base.where("d.department_id", actorDept as string);
  }

  // Search filter (keeps backend performant)
  if (search) {
    base.andWhere((qb: any) => {
      qb.where("su.first_name", "like", `%${search}%`)
        .orWhere("su.last_name", "like", `%${search}%`)
        .orWhere("c.name", "like", `%${search}%`)
        .orWhere("c.abbreviation", "like", `%${search}%`);
    });
    
  }

  // Date range filter
  if (date) {
    base.andWhere((qb: any) => {
      qb.where("f.date_given", "=", date);
    });
  }

  if (startDate) base.andWhere("f.date_given", ">=", startDate);
  if (endDate) base.andWhere("f.date_given", "<=", endDate);

  // Sorting
  base.orderBy("f.date_given", "desc").orderBy("f.feedback_id", "desc");

  const countQ = base.clone().clearSelect().clearOrder().count<{ total: any }>({ total: "*" }).first();
  const dataQ = base.clone().limit(limit).offset(offset);

  const [countRow, data] = await Promise.all([countQ, dataQ]);

  return {
    page,
    limit,
    total: Number(countRow?.total ?? 0),
    data: data as AppointmentFeedback[],
  };
}

// Optional: requires tb_feedback.is_visible column
export async function setFeedbackVisibility(actor: any, feedback_id: string, is_visible: unknown) {
  if (typeof is_visible !== "boolean") throw badRequest("is_visible must be true or false");

  const ctx = await getActorContext(actor.user_id);

  const hasVisible = await db.schema.hasColumn("tb_feedback", "is_visible");
  if (!hasVisible) {
    throw new Error("Feedback visibility is not supported yet (tb_feedback.is_visible missing).");
  }

  // Look the feedback up for everyone so a bad id returns 404 instead of a false "success".
  const row = await db("tb_feedback as f")
    .join("tb_appointment as a", "f.appointment_id", "a.appointment_id")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .where("f.feedback_id", feedback_id)
    .select("c.department_id")
    .first();

  if (!row) throw notFound("Feedback not found");
  // faculty_admin may only manage feedback within their department
  if (isOutsideScope(ctx, row.department_id)) throw forbidden();

  await db("tb_feedback")
    .where({ feedback_id })
    .update({ is_visible, updated_at: new Date() });

  return { success: true, feedback_id, is_visible };
}
