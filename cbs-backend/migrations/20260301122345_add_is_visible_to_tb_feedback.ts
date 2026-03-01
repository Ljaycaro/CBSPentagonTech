import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const has = await knex.schema.hasColumn("tb_feedback", "is_visible");
  if (!has) {
    await knex.schema.alterTable("tb_feedback", (table) => {
      table.boolean("is_visible").notNullable().defaultTo(true);
      table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  const has = await knex.schema.hasColumn("tb_feedback", "is_visible");
  if (has) {
    await knex.schema.alterTable("tb_feedback", (table) => {
      table.dropColumn("is_visible");
    });
  }
}