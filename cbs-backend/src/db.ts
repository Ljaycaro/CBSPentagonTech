// src/db.ts
import knex from 'knex';
import { resolve } from 'path';

const config = {
    development: {
    client: 'sqlite3',
    connection: {
      filename: resolve('./dev.sqlite3')
    },
    useNullAsDefault: true,
    migrations: {
      directory: resolve('./migrations')
    }
  }
}    // dynamic import
const db = knex(config.development);   // use .default because CJS export

export default db;

export interface UserModel {
    id? : string,
    username : string,
    email : string,
    password_hash? : string,
    created_at? : Date,
    updated_at? : Date
}

export const tbUser = () => db<UserModel>('tb_user');

export interface AuthTokenModel {
    id? : string,
    user_id : string,
    token : string,
    expires_at : Date,
    created_at? : Date,
    updated_at? : Date
}

export const tbAuthToken = () => db<AuthTokenModel>('tb_auth_token');

