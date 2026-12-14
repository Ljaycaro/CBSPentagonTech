import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    const hasIsActive = await knex.schema.hasColumn("tb_user", "is_active");
    if (!hasIsActive) {
        await knex.schema.alterTable("tb_user", (table) => {
            table.boolean("is_active").defaultTo(true);
            table.timestamp("deativated_at").nullable();
        });
    }
}


export async function down(knex: Knex): Promise<void> {
    const hasIsActive = await knex.schema.hasColumn("tb_user", "is_active");
    if (hasIsActive) {
        await knex.schema.alterTable("tb_user", (table) => {
            table.dropColumn("is_active");
            table.dropColumn("deativated_at");
        });
    }
}

