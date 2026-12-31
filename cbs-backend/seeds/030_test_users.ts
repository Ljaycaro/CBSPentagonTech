import type { Knex } from "knex";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

export async function seed(knex: Knex): Promise<void> {
  const SALT = 10;

  // Clear dependent tables (FK order: deepest children first)
  await knex("tb_auth_token").del();
  await knex("tb_user_attribute").del().catch(() => {}); // if exists
  await knex("tb_user_group").del();
  await knex("tb_student").del();
  await knex("tb_faculty").del();
  await knex("tb_user").del();

  // Fetch groups
  const groups = await knex("tb_group").select("group_id", "name");
  const groupMap = Object.fromEntries(groups.map((g: any) => [g.name, g.group_id]));

  if (!groupMap.system_admin || !groupMap.faculty_admin || !groupMap.faculty || !groupMap.student) {
    throw new Error("RBAC groups not seeded. Run 010_rbac seed first.");
  }

  // Fetch one department and one course
  const department = await knex("tb_department").where({ abbreviation: "CEAT" }).first();
  const course = await knex("tb_course").where({ abbreviation: "BSCS" }).first();

  if (!department || !course) {
    throw new Error("Departments/Courses not seeded. Run 020_departments_and_courses seed first.");
  }

  // Hash passwords
  const adminPassword = await bcrypt.hash("Admin123!", SALT);
  const studentPassword = await bcrypt.hash("Student123!", SALT);
  const facultyPassword = await bcrypt.hash("Faculty123!", SALT);
  const facultyAdminPassword = await bcrypt.hash("FacultyAdmin123!", SALT);

  // Generate user IDs
  const adminId = uuidv4();
  const studentUserId = uuidv4();
  const facultyUserId = uuidv4();
  const facultyAdminUserId = uuidv4();

  const now = new Date();

  await knex.transaction(async (trx) => {
    // 
    await trx("tb_user").insert([
      {
        user_id: adminId,
        school_id: "202300001",
        username: "admin.system",
        first_name: "System",
        last_name: "Administrator",
        email: "admin@nddu.edu.ph",
        password_hash: adminPassword,
        must_change_password: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: facultyAdminUserId,
        school_id: "202600003",
        username: "lory.andrales",
        first_name: "Lory",
        last_name: "Andrales",
        email: "loryandrales@nddu.edu.ph",
        password_hash: facultyAdminPassword,
        must_change_password: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: facultyUserId,
        school_id: "202400002",
        username: "maria.santos",
        first_name: "Maria",
        last_name: "Santos",
        email: "maria@nddu.edu.ph",
        password_hash: facultyPassword,
        must_change_password: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        // 
        user_id: studentUserId,
        school_id: "202400001",
        username: "louis.caro",
        first_name: "Louis",
        last_name: "Caro",
        email: "louis.caro@nddu.edu.ph",
        password_hash: studentPassword,
        must_change_password: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    // 
    await trx("tb_user_group").insert([
      { user_id: adminId, group_id: groupMap.system_admin, created_at: now },
      { user_id: facultyAdminUserId, group_id: groupMap.faculty_admin, created_at: now },
      { user_id: facultyUserId, group_id: groupMap.faculty, created_at: now },
      { user_id: studentUserId, group_id: groupMap.student, created_at: now },
    ]);

    // 
    await trx("tb_faculty").insert([
      {
        faculty_id: uuidv4(),
        user_id: facultyAdminUserId,
        department_id: department.department_id,
        created_at: now,
      },
      {
        faculty_id: uuidv4(),
        user_id: facultyUserId,
        department_id: department.department_id,
        created_at: now,
      },
    ]);

    // 
    await trx("tb_student").insert({
      student_id: uuidv4(),
      user_id: studentUserId,
      course_id: course.course_id,
      year_level: 3,
      created_at: now,
    });
  });
}