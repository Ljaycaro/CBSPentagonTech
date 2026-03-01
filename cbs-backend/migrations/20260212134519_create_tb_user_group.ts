import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_user_group", (table) => {
    table.string("user_id", 36).notNullable();
    table.string("group_id", 36).notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.primary(["user_id", "group_id"]);

    table.foreign("user_id").references("tb_user.user_id").onDelete("CASCADE");
    table.foreign("group_id").references("tb_group.group_id").onDelete("CASCADE");

    table.index(["user_id"]);
    table.index(["group_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_user_group");
}
