import db from "../../db";
import { getActorContext } from "../../auth/auth.middleware";
import { parseMonth } from "../../utils/pagination";
import { forbidden, notFound, badRequest } from "../../utils/http-error";

// A) List faculty for the admin faculty page
export async function listFaculty(
  actor_user_id: string,
  opts: { search: string; page: number; limit: number }
) {
  const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);

  const q = db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    .select(
      "f.faculty_id",
      "u.user_id",
      "u.school_id",
      "u.first_name",
      "u.last_name",
      "u.profile_photo_url",
      "u.email",
      "d.name as department_name",
      "d.abbreviation as department_abbrev"
    );

  // removed (deactivated) faculty should no longer appear in the list
  q.where("u.is_active", true);

  // scope by department for faculty_admin
  if (!isSystemAdmin) q.where("f.department_id", actorDept!);

  // search
  const s = opts.search.trim();
  if (s) {
    q.andWhere((b) => {
      b.where("u.first_name", "like", `%${s}%`)
        .orWhere("u.last_name", "like", `%${s}%`)
        .orWhere("u.email", "like", `%${s}%`)
        .orWhere("u.school_id", "like", `%${s}%`);
    });
  }

  q.orderBy("u.last_name", "asc").orderBy("u.first_name", "asc");

  const offset = (opts.page - 1) * opts.limit;
  const countQ = q.clone().clearSelect().clearOrder().count<{ total: any }>({ total: "*" }).first();
  const [countRow, rows] = await Promise.all([countQ, q.clone().limit(opts.limit).offset(offset)]);

  return { page: opts.page, limit: opts.limit, total: Number(countRow?.total ?? 0), data: rows };
}

// Overview endpoint: profile + attributes + bookings
export async function getFacultyOverview(actor_user_id: string, faculty_id: string, rawMonth?: string) {
  const month = parseMonth(rawMonth);
  const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);

  // 1) load faculty profile
  const faculty = await db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .join("tb_department as d", "f.department_id", "d.department_id")
    .where("f.faculty_id", faculty_id)
    .select(
      "f.faculty_id",
      "f.department_id",
      "u.user_id",
      "u.school_id",
      "u.username",
      "u.first_name",
      "u.last_name",
      "u.email",
      "u.profile_photo_url",
      "d.name as department_name",
      "d.abbreviation as department_abbr"
    )
    .first();

  if (!faculty) throw notFound("Faculty not found");

  // scope check (faculty_admin only sees their department)
  if (!isSystemAdmin && faculty.department_id !== actorDept) throw forbidden();

  //  load user attributes (gender/age/contact/expertise)
  const attrs = await db("tb_user_attribute")
    .where({ user_id: faculty.user_id })
    .select("attribute_key", "attribute_value");

  // convert to object: { gender: "...", age: "...", ... }
  const attributes: Record<string, string> = {};
  for (const a of attrs) attributes[a.attribute_key] = a.attribute_value;

  // load bookings (appointments)
  const bookingsQ = db("tb_appointment as a")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_user as su", "s.user_id", "su.user_id")
    .where("a.faculty_id", faculty_id)
    .select(
      "a.appointment_id",
      "a.date",
      "a.time_start",
      "a.time_end",
      "a.status",
      "a.priority",
      "a.topic",
      "su.first_name as student_first_name",
      "su.last_name as student_last_name",
      "su.school_id as student_school_id"
    )
    .orderBy([{ column: "a.date", order: "desc" }, { column: "a.time_start", order: "desc" }]);

  if (month) {
    bookingsQ.andWhereRaw("DATE_FORMAT(a.date, '%Y-%m') = ?", [month]);
  }

  const bookings = await bookingsQ;

  // stats (ex: total students catered)
  const studentsRow = await db("tb_appointment")
    .where({ faculty_id })
    .countDistinct<{ count: any }>("student_id as count")
    .first();

  return {
    faculty,
    attributes, // gender/age/contact_number/subject_expertise
    stats: { total_students_catered: Number(studentsRow?.count ?? 0) },
    bookings,
  };
}

export async function removeFaculty(actor_user_id: string, faculty_id: string) {
  const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);

  const faculty = await db("tb_faculty as f")
    .join("tb_user as u", "f.user_id", "u.user_id")
    .where("f.faculty_id", faculty_id)
    .select("f.faculty_id", "f.department_id", "u.user_id")
    .first();

  // The not-found check must come first: reading faculty.user_id on a missing row crashed.
  if (!faculty) throw notFound("Faculty not found");
  if (faculty.user_id === actor_user_id) throw badRequest("Cannot remove self");

  if (!isSystemAdmin && faculty.department_id !== actorDept) throw forbidden();

  return db.transaction(async (trx) => {
    // deactivate (soft delete) — requires the tb_user.deactivated_at migration
    await trx("tb_user")
      .where({ user_id: faculty.user_id })
      .update({
        is_active: false,
        deactivated_at: new Date(),
        updated_at: new Date(),
      });

    // revoke tokens
    await trx("tb_auth_token").where({ user_id: faculty.user_id }).delete();

    return { success: true, faculty_id, action: "deactivated" };
  });
}

/** Departments the actor may add faculty to: all for system_admin, their own for faculty_admin. */
export async function listDepartments(actor_user_id: string) {
  const { isSystemAdmin, actorDept } = await getActorContext(actor_user_id);

  const q = db("tb_department").select("department_id", "name", "abbreviation").orderBy("name", "asc");
  if (!isSystemAdmin) q.where("department_id", actorDept!);

  return { data: await q };
}
