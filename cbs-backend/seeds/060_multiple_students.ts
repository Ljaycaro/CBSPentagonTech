import type { Knex } from "knex";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

// Combined to make fictional students; every full name is unique
const FEMALE_NAMES = ["Angela", "Bianca", "Camille", "Danica", "Erika", "Francesca", "Giselle", "Hannah", "Isabel", "Jasmine", "Kyla", "Lianne", "Mika", "Nicole", "Patricia"];
const MALE_NAMES = ["Adrian", "Bryan", "Christian", "Daniel", "Elijah", "Francis", "Gabriel", "Harvey", "Ivan", "Joshua", "Kevin", "Lorenzo", "Marco", "Nathaniel", "Paolo"];
const LAST_NAMES = ["Aquino", "Alvarez", "Bernardo", "Castillo", "Domingo", "Espinosa", "Fernandez", "Gonzales", "Hernandez", "Ignacio", "Jimenez", "Lim", "Manalo", "Navarro", "Ocampo", "Pascual", "Quiambao", "Rivera", "Salazar", "Tolentino", "Uy", "Valdez", "Yap"];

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

  const howMany = 120; // change as you like

  const users: any[] = [];
  const students: any[] = [];
  const userGroups: any[] = [];
  const attributes: any[] = [];

  for (let i = 1; i <= howMany; i++) {
    const user_id = uuidv4();
    const student_id = uuidv4();
    const course = courses[(i - 1) % courses.length];

    const school_id = `${year}${pad(10000 + i, 5)}`.slice(0, 9); // 9 digits total, YYYYXXXXX
    const female = i % 2 === 0;
    const firstNames = female ? FEMALE_NAMES : MALE_NAMES;
    const first_name = firstNames[Math.floor((i - 1) / 2) % firstNames.length];
    const last_name = LAST_NAMES[(i * 7) % LAST_NAMES.length];
    const username = `student.${pad(i, 3)}`;
    const email = `${first_name}.${last_name}${i}@test.edu`.toLowerCase();
    const year_level = ((i - 1) % 4) + 1;

    for (const [attribute_key, attribute_value] of [
      ["gender", female ? "Female" : "Male"],
      ["age", String(17 + year_level + (i % 2))],
      ["contact_number", `09${pad(170000000 + i * 4321, 9)}`],
    ]) {
      attributes.push({ attribute_id: uuidv4(), user_id, attribute_key, attribute_value, created_at: now });
    }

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
      year_level,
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
    await trx("tb_user_attribute").insert(attributes);
  });

  console.log(`Seeded ${howMany} students.`);
}