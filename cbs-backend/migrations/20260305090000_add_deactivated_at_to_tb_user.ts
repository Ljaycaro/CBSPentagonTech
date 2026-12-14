import type { Knex } from "knex";

// removeFaculty() soft-deletes users by setting `deactivated_at`,
// but no earlier migration created the column, so removal always failed.
export async function up(knex: Knex): Promise<void> {
  const has = await knex.schema.hasColumn("tb_user", "deactivated_at");
  if (!has) {
    await knex.schema.alterTable("tb_user", (table) => {
      table.timestamp("deactivated_at").nullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  const has = await knex.schema.hasColumn("tb_user", "deactivated_at");
  if (has) {
    await knex.schema.alterTable("tb_user", (table) => {
      table.dropColumn("deactivated_at");
    });
  }
}
