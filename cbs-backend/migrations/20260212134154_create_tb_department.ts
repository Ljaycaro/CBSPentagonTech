import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_department", (table) => {
    table.string("department_id", 36).primary();
    table.string("name", 100).notNullable().unique();
    table.string("abbreviation", 20).notNullable().unique();
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_department");
}
