// scripts/reset-db.ts
import knex from 'knex';
import config from '../knexfile';

async function reset() {
    // Access the specific environment config
    // Depending on how your knexfile is structured, it might be config.development
    const dbConfig = config.development || config;

    if (!dbConfig.client) {
        console.error("Error: Could not find 'client' in knexfile. Check your export structure.");
        process.exit(1);
    }

    const maintenanceDb = knex({
        client: process.env.DB_CLIENT || 'mysql2',
        connection: {
            host: process.env.DB_HOST,
            port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        },
        migrations: {
            directory: process.env.NODE_ENV === 'production' ? './migrations' : './migrations'
        }
    });
    try {
        console.log("Dropping database cbs_db...");
        await maintenanceDb.raw('DROP DATABASE IF EXISTS cbs_db');

        console.log("Creating database cbs_db...");
        await maintenanceDb.raw('CREATE DATABASE cbs_db');

        console.log("Database reset successful.");
    } catch (error) {
        console.error("Database reset failed:", error);
    } finally {
        await maintenanceDb.destroy();
    }
}

reset();