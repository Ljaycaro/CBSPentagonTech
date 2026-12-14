import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_feedback", (table) => {
    table.string("feedback_id", 36).primary();

    table.string("appointment_id", 36).notNullable();
    table.string("sender_id", 36).notNullable();   // tb_user.user_id
    table.string("receiver_id", 36).notNullable(); // tb_user.user_id

    table.text("feedback_text").notNullable();
    table.date("date_given").notNullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.foreign("appointment_id").references("tb_appointment.appointment_id").onDelete("CASCADE");
    table.foreign("sender_id").references("tb_user.user_id").onDelete("CASCADE");
    table.foreign("receiver_id").references("tb_user.user_id").onDelete("CASCADE");

    table.index(["appointment_id"]);
    table.index(["sender_id"]);
    table.index(["receiver_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_feedback");
}
