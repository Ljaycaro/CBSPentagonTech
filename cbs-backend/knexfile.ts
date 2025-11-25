import type { Knex } from 'knex';
import { resolve } from 'path';

const config: { [key: string]: Knex.Config } = {
  development: {
    client: 'sqlite3',
    connection: {
      filename: resolve('./dev.sqlite3')
    },
    useNullAsDefault: true,
    migrations: {
      directory: resolve('./migrations')
    }
  },
  
  production: {
    client: 'mariadb',
    connection: {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    },
    migrations: {
      directory: resolve('./migrations')
    }
  }
};

export default config;