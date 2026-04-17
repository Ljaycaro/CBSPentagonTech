import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex("tb_appointment")
    .where({ priority: "default" })
    .update({ priority: "medium" });

  await knex.raw(`
    ALTER TABLE tb_appointment
    MODIFY COLUMN priority ENUM('low','medium','high')
    NOT NULL DEFAULT 'medium'
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`
    ALTER TABLE tb_appointment
    MODIFY COLUMN priority ENUM('default','low','medium','high')
    NOT NULL DEFAULT 'default'
  `);
}
