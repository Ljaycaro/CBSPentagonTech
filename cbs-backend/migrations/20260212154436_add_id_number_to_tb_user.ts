import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tb_user", (table) => {
    table.string("school_id", 9).notNullable().unique();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tb_user", (table) => {
    table.dropColumn("school_id");
    
  });
}
