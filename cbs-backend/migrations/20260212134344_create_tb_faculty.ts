import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_faculty", (table) => {
    table.string("faculty_id", 36).primary();
    table.string("user_id", 36).notNullable().unique(); // 1:1 with tb_user
    table.string("department_id", 36).notNullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.foreign("user_id").references("tb_user.user_id").onDelete("CASCADE");
    table
      .foreign("department_id")
      .references("tb_department.department_id")
      .onDelete("RESTRICT");

    table.index(["department_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_faculty");
}
