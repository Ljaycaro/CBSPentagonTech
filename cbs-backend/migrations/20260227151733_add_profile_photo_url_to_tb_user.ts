import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasColumn("tb_user", "profile_photo_url");
  if (!exists) {
    await knex.schema.alterTable("tb_user", (table) => {
      table.string("profile_photo_url", 255).nullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  const exists = await knex.schema.hasColumn("tb_user", "profile_photo_url");
  if (exists) {
    await knex.schema.alterTable("tb_user", (table) => {
      table.dropColumn("profile_photo_url");
    });
  }
}