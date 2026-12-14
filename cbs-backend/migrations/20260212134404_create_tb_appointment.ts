import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_appointment", (table) => {
    table.string("appointment_id", 36).primary();

    table.string("faculty_id", 36).notNullable();
    table.string("student_id", 36).notNullable();

    table.date("date").notNullable();
    table.time("time_start").notNullable();
    table.time("time_end").notNullable();

    table.string("status", 30).notNullable(); // e.g. pending/confirmed/cancelled/rescheduled/completed
    table.string("topic", 150).nullable();
    table.text("notes").nullable();

    // optional for your "urgent flag" idea
    table.boolean("is_urgent").notNullable().defaultTo(false);

    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());

    table.foreign("faculty_id").references("tb_faculty.faculty_id").onDelete("CASCADE");
    table.foreign("student_id").references("tb_student.student_id").onDelete("CASCADE");

    table.index(["faculty_id", "date"]);
    table.index(["student_id", "date"]);

    // optional: prevent exact duplicate booking slots for same faculty
    table.unique(["faculty_id", "date", "time_start", "time_end"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_appointment");
}
