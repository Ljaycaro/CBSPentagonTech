import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const hasResetToken = await knex.schema.hasColumn("tb_user", "password_reset_token");
  const hasResetExpiry = await knex.schema.hasColumn("tb_user", "password_reset_expires_at");

  if (!hasResetToken || !hasResetExpiry) {
    await knex.schema.alterTable("tb_user", (table) => {
      if (!hasResetToken) table.string("password_reset_token", 64).nullable();
      if (!hasResetExpiry) table.timestamp("password_reset_expires_at").nullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  const hasResetToken = await knex.schema.hasColumn("tb_user", "password_reset_token");
  const hasResetExpiry = await knex.schema.hasColumn("tb_user", "password_reset_expires_at");

  if (hasResetToken || hasResetExpiry) {
    await knex.schema.alterTable("tb_user", (table) => {
      if (hasResetToken) table.dropColumn("password_reset_token");
      if (hasResetExpiry) table.dropColumn("password_reset_expires_at");
    });
  }
}
