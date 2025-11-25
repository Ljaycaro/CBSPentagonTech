import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    return knex.schema.createTable('tb_auth_token', (table) => {
        table.string('id').primary(); // UUID
        table.string('user_id').notNullable();
        table.text('token').unique().notNullable();
        table.timestamp('expires_at').notNullable();
        table.timestamps(true, true); // created_at, updated_at

        // Foreign key constraint (optional, if you have tb_user table)
        table.foreign('user_id').references('id').inTable('tb_user').onDelete('CASCADE');
        
        // Index for faster lookups
        table.index('token');
        table.index('user_id');
        table.index('expires_at');
  });
}


export async function down(knex: Knex): Promise<void> {
    return knex.schema.dropTableIfExists('tb_auth_token');
}

