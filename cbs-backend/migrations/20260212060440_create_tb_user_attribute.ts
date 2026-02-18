import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_user_attribute", (table) => {
    table.string("attribute_id", 36).primary();
    table.string("user_id", 36).notNullable();

    table.string("attribute_key", 80).notNullable();
    table.string("attribute_value", 255).notNullable();

    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.foreign("user_id").references("tb_user.user_id").onDelete("CASCADE");

    table.index(["user_id"]);
    table.unique(["user_id", "attribute_key"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_user_attribute");
}
