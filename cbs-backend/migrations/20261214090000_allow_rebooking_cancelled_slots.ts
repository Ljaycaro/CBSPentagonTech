import type { Knex } from "knex";

/**
 * tb_appointment had UNIQUE(faculty_id, date, time_start, time_end).
 * Rejected and cancelled bookings are supposed to free their slot (the booking
 * service ignores them when checking conflicts), but the unique index still
 * blocked anyone from booking that exact slot again.
 *
 * Double-booking is now prevented in bookAppointment() inside a transaction
 * that locks the faculty row, so the constraint is replaced with a plain index.
 */
const COLUMNS = ["faculty_id", "date", "time_start", "time_end"];

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tb_appointment", (table) => {
    table.dropUnique(COLUMNS);
    table.index(COLUMNS, "tb_appointment_faculty_slot_index");
  });
}

export async function down(knex: Knex): Promise<void> {
  // Fails if active + cancelled bookings now share a slot; clean those up first.
  await knex.schema.alterTable("tb_appointment", (table) => {
    table.dropIndex(COLUMNS, "tb_appointment_faculty_slot_index");
    table.unique(COLUMNS);
  });
}
