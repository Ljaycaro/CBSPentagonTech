import knex from 'knex';
declare const db: knex.Knex<any, unknown[]>;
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
    must_change_password?: boolean;
    password_changed_at?: Date;
    password_reset_token?: string | null;
    password_reset_expires_at?: Date | null;
}
export declare const tb_user: () => knex.Knex.QueryBuilder<UserModel, {
    _base: UserModel;
    _hasSelection: false;
    _keys: never;
    _aliases: {};
    _single: false;
    _intersectProps: {};
    _unionProps: never;
}[]>;
export interface tb_auth_token {
    auth_token_id?: string;
    user_id: string;
    token: string;
    expires_at: Date;
    created_at?: Date;
    updated_at?: Date;
}
export declare const tb_auth_token: () => knex.Knex.QueryBuilder<tb_auth_token, {
    _base: tb_auth_token;
    _hasSelection: false;
    _keys: never;
    _aliases: {};
    _single: false;
    _intersectProps: {};
    _unionProps: never;
}[]>;
//# sourceMappingURL=db.d.ts.map