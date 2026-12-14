import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tb_auth_token", (table) => {
    table.dropUnique(["token"]);
  });

  await knex.schema.alterTable("tb_auth_token", (table) => {
    table.string("token", 64).notNullable().alter();
    table.unique(["token"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tb_auth_token", (table) => {
    table.dropUnique(["token"]);
  });

  await knex.schema.alterTable("tb_auth_token", (table) => {
    table.string("token", 36).notNullable().alter();
    table.unique(["token"]);
  });
}
