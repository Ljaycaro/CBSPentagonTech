import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('tb_group', (table) => {
        table.string('group_id', 36).primary();
        table.string('name', 50).unique().notNullable();    
        table.string('description', 255).nullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());
    });
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists('tb_group')
}

