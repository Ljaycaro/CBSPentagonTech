import type { Knex } from "knex";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

export async function seed(knex: Knex): Promise<void> {
  // Clear tables (order matters because of FK constraints)
  await knex("tb_auth_token").del();
  await knex("tb_user").del();

  const SALT_ROUNDS = 10;

  // Pre-hash passwords
  const adminPassword = await bcrypt.hash("Admin123!", SALT_ROUNDS);
  const studentPassword = await bcrypt.hash("Student123!", SALT_ROUNDS);
  const facultyPassword = await bcrypt.hash("Faculty123!", SALT_ROUNDS);

  // Generate IDs
  const adminId = uuidv4();
  const studentId = uuidv4();
  const facultyId = uuidv4();

  await knex("tb_user").insert([
    {
      user_id: adminId,
      school_id: "ADMIN001",
      username: "admin.system",
      first_name: "System",
      last_name: "Administrator",
      email: "admin@school.edu",
      password_hash: adminPassword,
      must_change_password: false,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      user_id: studentId,
      school_id: "202400001",
      username: "juan.delaCruz",
      first_name: "Juan",
      last_name: "Dela Cruz",
      email: "juan@student.edu",
      password_hash: studentPassword,
      must_change_password: true,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      user_id: facultyId,
      school_id: "FAC0001",
      username: "maria.santos",
      first_name: "Maria",
      last_name: "Santos",
      email: "maria@faculty.edu",
      password_hash: facultyPassword,
      must_change_password: true,
      created_at: new Date(),
      updated_at: new Date(),
    },
  ]);
}
