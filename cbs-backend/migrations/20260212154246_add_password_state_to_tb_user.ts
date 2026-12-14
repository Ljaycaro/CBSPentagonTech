import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tb_user", (table) => {
    table.boolean("must_change_password").notNullable().defaultTo(true);
    table.timestamp("password_changed_at").nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tb_user", (table) => {
    table.dropColumn("must_change_password");
    table.dropColumn("password_changed_at");
  });
}
