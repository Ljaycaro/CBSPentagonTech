import type { Knex } from 'knex';
import { resolve } from 'path';
import dotenv from 'dotenv';

// Load .env variables
dotenv.config();

export const config: { [key: string]: Knex.Config } = {
  development: {
    client: process.env.DB_CLIENT || 'mysql2',
    connection: {
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'cbs_db'
    },
    migrations: {
      directory: resolve(__dirname, 'migrations')
    }
  },

  production: {
    client: process.env.DB_CLIENT || 'mysql2',
    connection: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    },
    migrations: {
      directory: resolve(__dirname, 'migrations')
    }
  }
};

export default config;
