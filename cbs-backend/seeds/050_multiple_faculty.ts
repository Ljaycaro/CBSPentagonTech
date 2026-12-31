import type { Knex } from "knex";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

function randomAge(min = 28, max = 55) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function seed(knex: Knex): Promise<void> {
  const SALT = 10;
  const now = new Date();

  // Get faculty group
  const facultyGroup = await knex("tb_group")
    .where({ name: "faculty" })
    .first();

  if (!facultyGroup) {
    throw new Error("Faculty group not found. Run RBAC seed first.");
  }

  // Get ALL departments (including the new one you added)
  const departments = await knex("tb_department").select("*");

  if (departments.length < 2) {
    throw new Error("You need at least 2 departments.");
  }

  // Fictional faculty, spread across both departments
  const facultyNames = [
    { first: "Jonathan", last: "Reyes", gender: "Male", dept: "CEAT", expertise: "Software Engineering" },
    { first: "Anna Marie", last: "Villanueva", gender: "Female", dept: "CEAT", expertise: "Database Systems" },
    { first: "Carlo", last: "Torres", gender: "Male", dept: "CEAT", expertise: "Computer Networks" },
    { first: "Beatriz", last: "Lopez", gender: "Female", dept: "CEAT", expertise: "Artificial Intelligence" },
    { first: "Michael", last: "Dela Cruz", gender: "Male", dept: "CEAT", expertise: "Structural Engineering" },
    { first: "Sarah", last: "Mendoza", gender: "Female", dept: "CHS", expertise: "Community Health Nursing" },
    { first: "David", last: "Ramos", gender: "Male", dept: "CHS", expertise: "Clinical Chemistry" },
    { first: "Karen", last: "Garcia", gender: "Female", dept: "CHS", expertise: "Maternal and Child Nursing" },
    { first: "Ramon", last: "Bautista", gender: "Male", dept: "CHS", expertise: "Microbiology" }
  ];

  const defaultPassword = await bcrypt.hash("Faculty123!", SALT);

  for (let i = 0; i < facultyNames.length; i++) {
    const dept = departments.find((d) => d.abbreviation === facultyNames[i].dept);
    const user_id = uuidv4();
    const faculty_id = uuidv4();

    const school_id = `2026${String(i + 10).padStart(5, "0")}`; // YYYYXXXXX format
    const username = `${facultyNames[i].first}.${facultyNames[i].last}`.toLowerCase().replace(/ /g, "");

    // Insert user
    await knex("tb_user").insert({
      user_id,
      school_id,
      username,
      first_name: facultyNames[i].first,
      last_name: facultyNames[i].last,
      email: `${username}@nddu.edu.ph`,
      password_hash: defaultPassword,
      must_change_password: true,
      is_active: true,
      created_at: now,
      updated_at: now,
    });

    // Assign faculty group
    await knex("tb_user_group").insert({
      user_id,
      group_id: facultyGroup.group_id,
      created_at: now,
    });

    // Insert faculty profile
    await knex("tb_faculty").insert({
      faculty_id,
      user_id,
      department_id: dept.department_id,
      created_at: now,
    });

    // Insert attributes
    const { gender, expertise } = facultyNames[i];
    const age = randomAge();

    await knex("tb_user_attribute").insert([
      {
        attribute_id: uuidv4(),
        user_id,
        attribute_key: "gender",
        attribute_value: gender,
        created_at: now,
      },
      {
        attribute_id: uuidv4(),
        user_id,
        attribute_key: "age",
        attribute_value: String(age),
        created_at: now,
      },
      {
        attribute_id: uuidv4(),
        user_id,
        attribute_key: "contact_number",
        attribute_value: `09${Math.floor(100000000 + Math.random() * 900000000)}`,
        created_at: now,
      },
      {
        attribute_id: uuidv4(),
        user_id,
        attribute_key: "subject_expertise",
        attribute_value: expertise,
        created_at: now,
      },
    ]);
  }

  console.log("Multi-department faculty seeded successfully.");
}