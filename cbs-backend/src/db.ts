// src/db.ts
import knex from 'knex';
import dotenv from 'dotenv';

// Load environment variables from .env
dotenv.config();

// Build Knex config dynamically from env
const db = knex({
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

export default db;

export interface UserModel {
  id?: number;
  username: string;
  email: string;
  password_hash?: string;
  created_at?: Date;
  updated_at?: Date;
}

export const tb_user = () => db<UserModel>('tb_user');

export interface AuthTokenModel {
  id?: number;
  user_id: number;
  token: string;
  expires_at: Date;
  created_at?: Date;
  updated_at?: Date;
}

export const tbAuthToken = () => db<AuthTokenModel>('tb_auth_token');
