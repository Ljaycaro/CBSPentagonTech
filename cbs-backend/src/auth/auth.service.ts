import bcrypt from "bcrypt";
import  crypto  from "crypto";
import { v4 as uuidv4 } from "uuid";
import { tb_auth_token, tb_user, UserModel } from "../db";
import { LoginDTO } from "./auth.type";
const SALT_ROUNDS = 10;
const TOKEN_EXPIRY_HOURS = 24;

function generateTempPassword(length = 12) {
  return crypto.randomBytes(18).toString("base64url").slice(0, length);
}

function normalizeUsernamePart(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

async function generateUsername(first: string, last: string, school_id: string){
  const baseUsername = `${normalizeUsernamePart(first)}${normalizeUsernamePart(last)}${school_id}`;
  let username = baseUsername;
  let suffix = 1;

  while (true) {
    const exists = await tb_user().where({ username }).first();
    if (!exists) return username;
    suffix += 1;
    username = `${baseUsername}${suffix}`.slice(0, 50);
  }
}

// admin only register 

export async function registerUser(data :{
  school_id: string;
  first_name: string;
  last_name: string;
  email: string;
}){
    const existing_school_id = await tb_user().where({ school_id: data.school_id}).first();
    if(existing_school_id) throw new Error("School ID already exists");

    const existing_email = await tb_user().where({ email: data.email}).first();
    if(existing_email) throw new Error("Email already exists");

    const user_id = uuidv4();
    const username = await generateUsername(data.first_name, data.last_name, data.school_id);
    const tempPassword = generateTempPassword();
    const password_hash = await bcrypt.hash(tempPassword, SALT_ROUNDS);

    await tb_user().insert({
        user_id,
        school_id: data.school_id,
        username,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password_hash,
        must_change_password: true,
        created_at: new Date(),
        updated_at: new Date(),
    } as any);

    return {
      user: {user_id, school_id: data.school_id, username, first_name: data.first_name, last_name: data.last_name, email: data.email}
      , tempPassword
    };
}


export async function login(data: LoginDTO) {
  const user = await tb_user()
    .where("username", data.identifier)
    .orWhere("email", data.identifier)
    .first();

  if (!user) throw new Error("Invalid username/email or password");

  const match = await bcrypt.compare(data.password, user.password_hash);
  if (!match) throw new Error("Invalid username/email or password");

  const token = crypto.randomBytes(32).toString("hex");
  const expires_at = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

  await tb_auth_token().insert({
    auth_token_id: uuidv4(),
    user_id: user.user_id,
    token,
    expires_at,
    created_at: new Date(),
    updated_at: new Date(),
  });

  return {
    token,
    expires_at,
    must_change_password: user.must_change_password === true,
  };
}

export async function ChangePassword(data: {
  user_id: string;
  old_password: string;
  new_password: string;
}){
  const user = await tb_user().where({ user_id: data.user_id }).first();
  if(!user) throw new Error("User not found");

  const match = await bcrypt.compare(data.old_password, user.password_hash);
  if (!match) throw new Error("Password Incorrect");

  const new_hash = await bcrypt.hash(data.new_password, SALT_ROUNDS);
  
  await tb_user().where({ user_id: data.user_id }).update({
    password_hash: new_hash,
    must_change_password: false, 
    password_changed_at: new Date(),
    updated_at: new Date(),
  }); 
  return { message: "Password changed successfully" };
}