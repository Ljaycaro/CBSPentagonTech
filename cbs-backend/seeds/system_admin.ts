import type { Knex } from "knex";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

export async function seed(knex: Knex): Promise<void> {
  const SALT = 10;

  const systemAdminGroup = await knex("tb_group").where({ name: "system_admin" }).first();
  if (!systemAdminGroup) throw new Error("system_admin group missing. Run 010_rbac seed first.");

  // Create user
  const user_id = uuidv4();
  const password_hash = await bcrypt.hash("Admin123!", SALT);

  await knex("tb_user").insert({
    user_id,
    school_id: "000000001",
    username: "admin.system",
    first_name: "System",
    last_name: "Admin",
    email: "admin@school.edu",
    password_hash,
    must_change_password: false,
    created_at: new Date(),
    updated_at: new Date(),
  });

  // Assign role
  await knex("tb_user_group").insert({
    user_id,
    group_id: systemAdminGroup.group_id,
    created_at: new Date(),
  });
}
