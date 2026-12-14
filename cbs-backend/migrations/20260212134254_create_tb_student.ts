import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_student", (table) => {
    table.string("student_id", 36).primary();
    table.string("user_id", 36).notNullable().unique(); // 1:1 with tb_user
    table.string("course_id", 36).notNullable();
    table.integer("year_level").notNullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.foreign("user_id").references("tb_user.user_id").onDelete("CASCADE");
    table.foreign("course_id").references("tb_course.course_id").onDelete("RESTRICT");

    table.index(["course_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_student");
}
