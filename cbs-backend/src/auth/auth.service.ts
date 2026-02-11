import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import db, { tb_user, tbAuthToken, UserModel } from '../db';
import { LoginDTO, RegisterDTO } from './auth.type';

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY_HOURS = 24;

export async function register(data: RegisterDTO) {
  // Check if user exists
  const existing = await tb_user().where({ email: data.email }).first();
  if (existing) throw new Error('Email already registered');

  // Hash password
  const password_hash = await bcrypt.hash(data.password, SALT_ROUNDS);

  // Insert new user
  const [user] = await tb_user().insert({
    username: data.username,
    email: data.email,
    password_hash,
    created_at: new Date(),
    updated_at: new Date()
  }).returning('*');

  return { id: user.id, username: user.username, email: user.email };
}

export async function login(data: LoginDTO) {
  // Find user by email
  const user: UserModel | undefined = await tb_user().where({ email: data.email }).first();
  if (!user || !user.password_hash) throw new Error('Invalid credentials');

  // Compare password
  const match = await bcrypt.compare(data.password, user.password_hash);
  if (!match) throw new Error('Invalid credentials');

  // Generate token
  const token = uuidv4();
  const expires_at = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

  await tbAuthToken().insert({
    user_id: user.id!,
    token,
    expires_at,
    created_at: new Date(),
    updated_at: new Date()
  });

  return { token, user: { id: user.id, username: user.username, email: user.email } };
}
