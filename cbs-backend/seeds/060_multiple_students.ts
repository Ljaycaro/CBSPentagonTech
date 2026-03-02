import type { Knex } from "knex";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

function pad(n: number, len: number) {
  return String(n).padStart(len, "0");
}

export async function seed(knex: Knex): Promise<void> {
  const SALT = 10;
  const now = new Date();
  const year = now.getFullYear(); // e.g. 2026

  const courses = await knex("tb_course").select("course_id");
  if (!courses.length) throw new Error("No courses found. Run 020_departments_and_courses seed first.");

  const studentGroup = await knex("tb_group").where({ name: "student" }).first();
  if (!studentGroup) throw new Error("Student group not found. Run 010_rbac seed first.");

  const password_hash = await bcrypt.hash("Student123!", SALT);

  const howMany = 30; // change as you like

  const users: any[] = [];
  const students: any[] = [];
  const userGroups: any[] = [];

  for (let i = 1; i <= howMany; i++) {
    const user_id = uuidv4();
    const student_id = uuidv4();
    const course = courses[(i - 1) % courses.length];

    const school_id = `${year}${pad(10000 + i, 5)}`.slice(0, 9); // 9 digits total, YYYYXXXXX
    const first_name = `Student${i}`;
    const last_name = `Test${i}`;
    const username = `student.${pad(i, 3)}`;
    const email = `student${i}@test.edu`;

    users.push({
      user_id,
      school_id,
      username,
      first_name,
      last_name,
      email,
      password_hash,
      must_change_password: true,
      is_active: true,
      created_at: now,
      updated_at: now,
    });

    students.push({
      student_id,
      user_id,
      course_id: course.course_id,
      year_level: ((i - 1) % 4) + 1,
      created_at: now,
    });

    userGroups.push({
      user_id,
      group_id: studentGroup.group_id,
      created_at: now,
    });
  }

  await knex.transaction(async (trx) => {
    await trx("tb_user").insert(users);
    await trx("tb_student").insert(students);
    await trx("tb_user_group").insert(userGroups);
  });

  console.log(`Seeded ${howMany} students.`);
}