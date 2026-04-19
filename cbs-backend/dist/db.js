"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tb_auth_token = exports.tb_user = void 0;
// src/db.ts
const knex_1 = __importDefault(require("knex"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables from .env
dotenv_1.default.config();
// Build Knex config dynamically from env
const db = (0, knex_1.default)({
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
exports.default = db;
const tb_user = () => db('tb_user');
exports.tb_user = tb_user;
const tb_auth_token = () => db('tb_auth_token');
exports.tb_auth_token = tb_auth_token;
//# sourceMappingURL=db.js.map