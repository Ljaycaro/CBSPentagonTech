import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("tb_user", table => {
    table.string("user_id", 36).primary();
    table.string("username", 50).notNullable().unique();
    table.string("first_name", 50).notNullable();
    table.string("last_name", 50).notNullable();
    table.string("email", 50).unique();
    table.string("password_hash",255).notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.string("school_id", 20).unique().notNullable();
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("tb_user");
}
