import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";

export async function seed(knex: Knex): Promise<void> {
  // delete existing attributes (safe to re-run)
  await knex("tb_user_attribute").del();

  // Find seeded users (change these identifiers if your users differ)
  const admin = await knex("tb_user").where({ username: "admin.system" }).first();
  const faculty = await knex("tb_user").where({ email: "loryandrales@nddu.edu.ph" }).first();
  const student = await knex("tb_user").where({ email: "juan@student.edu" }).first();

  if (!admin || !faculty || !student) {
    throw new Error("Seed users not found. Run your test user seed first.");
  }

  // Helper to insert attribute
  const attr = (user_id: string, key: string, value: string) => ({
    attribute_id: uuidv4(),
    user_id,
    attribute_key: key,
    attribute_value: value,
    created_at: new Date(),
  });

  await knex("tb_user_attribute").insert([
    // Faculty attributes (used by Admin Faculty page)
    attr(faculty.user_id, "gender", "Female"),
    attr(faculty.user_id, "age", "38"),
    attr(faculty.user_id, "contact_number", "+63 9012 345 6789"),
    attr(faculty.user_id, "subject_expertise", "Automata Theory"),

    // Student attributes (optional)
    attr(student.user_id, "gender", "Male"),
    attr(student.user_id, "age", "20"),
    attr(student.user_id, "contact_number", "+63 9123 222 1111"),

    // Admin attributes (optional)
    attr(admin.user_id, "contact_number", "+63 9999 000 0000"),
  ]);
}
