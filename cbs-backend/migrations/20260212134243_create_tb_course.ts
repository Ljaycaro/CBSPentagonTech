import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_course", (table) => {
    table.string("course_id", 36).primary();
    table.string("department_id", 36).notNullable();
    table.string("name", 120).notNullable();
    table.string("abbreviation", 20).notNullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());

    table
      .foreign("department_id")
      .references("tb_department.department_id")
      .onDelete("RESTRICT");

    table.index(["department_id"]);
    table.unique(["department_id", "name"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_course");
}
