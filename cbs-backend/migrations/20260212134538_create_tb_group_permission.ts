import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tb_group_permission", (table) => {
    table.string("group_id", 36).notNullable();
    table.string("permission_id", 36).notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.primary(["group_id", "permission_id"]);

    table.foreign("group_id").references("tb_group.group_id").onDelete("CASCADE");
    table.foreign("permission_id").references("tb_permission.permission_id").onDelete("CASCADE");

    table.index(["group_id"]);
    table.index(["permission_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tb_group_permission");
}
