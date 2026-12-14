import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_permission", (table) => {
    table.string("permission_id", 36).primary();
    table.string("name", 100).notNullable().unique(); // e.g. faculty:appointments:view
    table.string("description", 255).nullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_permission");
}