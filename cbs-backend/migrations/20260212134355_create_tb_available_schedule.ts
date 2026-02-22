import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_available_schedule", (table) => {
    table.string("available_schedule_id", 36).primary();
    table.string("faculty_id", 36).notNullable();

    // You can store day as: "Mon", "Tue", ...
    table.string("available_day", 10).notNullable();

    // MySQL TIME type
    table.time("available_time_start").notNullable();
    table.time("available_time_end").notNullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());

    table
      .foreign("faculty_id")
      .references("tb_faculty.faculty_id")
      .onDelete("CASCADE");

    table.index(["faculty_id"]);
    table.index(["available_day"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_available_schedule");
}
