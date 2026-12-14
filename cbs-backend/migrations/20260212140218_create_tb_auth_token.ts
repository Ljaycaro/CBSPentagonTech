import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("tb_auth_token", (table) => {
    table.string("auth_token_id", 36).primary();
    table.string("user_id", 36).notNullable();
    table.string("token", 36).notNullable().unique(); // uuid length
    table.timestamp("expires_at").notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());

    table.foreign("user_id").references("tb_user.user_id").onDelete("CASCADE");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_auth_token");
}
