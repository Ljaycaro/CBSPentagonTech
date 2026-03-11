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
  is_active: number | boolean;
  user_id: string;
  school_id: string;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  password_hash: string;
  created_at?: Date;
  updated_at?: Date;

  must_change_password?: boolean; // optional, can be null in DB, treat as false if null
  password_changed_at?: Date;
  password_reset_token?: string | null;
  password_reset_expires_at?: Date | null;
}

export const tb_user = () => db<UserModel>('tb_user');

export interface tb_auth_token {
  auth_token_id?: string; // 
  user_id: string;        // 
  token: string;
  expires_at: Date;
  created_at?: Date;
  updated_at?: Date;
}

export const tb_auth_token = () => db<tb_auth_token>('tb_auth_token');
