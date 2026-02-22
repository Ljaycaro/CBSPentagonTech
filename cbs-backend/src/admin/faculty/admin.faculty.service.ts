import db from "../../db";

async function getActorContext(actor_user_id: string) {
  // find roles
  const roles = await db("tb_user_group as ug")
    .join("tb_group as g", "ug.group_id", "g.group_id")
    .where("ug.user_id", actor_user_id)
    .select("g.name");

  const roleSet = new Set(roles.map((r: any) => r.name));
  const isSystemAdmin = roleSet.has("system_admin");
  const isFacultyAdmin = roleSet.has("faculty_admin");

  if (!isSystemAdmin && !isFacultyAdmin) throw new Error("Forbidden");

  // if faculty_admin -> find their department
  let actorDept: string | null = null;
  if (!isSystemAdmin) {
    const fac = await db("tb_faculty").where({ user_id: actor_user_id }).first();
    actorDept = fac?.department_id ?? null;
    if (!actorDept) throw new Error("Faculty admin department not found");
  }

  return { isSystemAdmin, actorDept };
}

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
      "u.email",
      "d.department_name",
      "d.abbreviation"
    );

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

  const offset = (opts.page - 1) * opts.limit;
  const rows = await q.limit(opts.limit).offset(offset);

  return { page: opts.page, limit: opts.limit, data: rows };
}

// B) Overview endpoint: profile + attributes + bookings
export async function getFacultyOverview(actor_user_id: string, faculty_id: string, month?: string) {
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
      "d.name as department_name",
      "d.abbreviation as department_abbr"
    )
    .first();

  if (!faculty) throw new Error("Faculty not found");

  // 2) scope check (faculty_admin only sees their department)
  if (!isSystemAdmin && faculty.department_id !== actorDept) throw new Error("Forbidden");

  // 3) load user attributes (gender/age/contact/expertise)
  const attrs = await db("tb_user_attribute")
    .where({ user_id: faculty.user_id })
    .select("attribute_key", "attribute_value");

  // convert to object: { gender: "...", age: "...", ... }
  const attributes: Record<string, string> = {};
  for (const a of attrs) attributes[a.attribute_key] = a.attribute_value;

  // 4) load bookings (appointments)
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
      "a.is_urgent",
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

  // 5) stats (ex: total students catered)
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