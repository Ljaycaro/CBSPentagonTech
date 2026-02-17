import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasColumn("tb_user", "school_id");
  if (!exists) {
    await knex.schema.alterTable("tb_user", (table) => {
      table.string("school_id", 20).notNullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasColumn("tb_user", "school_id");
  if (exists) {
    await knex.schema.alterTable("tb_user", (table) => {
      table.dropColumn("school_id");
    });
  }
}
