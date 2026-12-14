import bcrypt from "bcrypt";
import  crypto  from "crypto";
import { v4 as uuidv4 } from "uuid";
import type { Knex } from "knex";
import db, { tb_auth_token, tb_user } from "../db";
import { getActorContext } from "./auth.middleware";
import { badRequest } from "../utils/http-error";
import type { RegisterFacultyDTO, RegisterStudentDTO, LoginDTO } from "./auth.type";

const TOKEN_EXPIRY_HOURS = 24;
const SALT_ROUNDS = 10;
const RESET_TOKEN_EXPIRY_MINUTES = 30;
const MIN_PASSWORD_LENGTH = 8;

function assertPasswordStrength(password: string, field = "new_password") {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`${field} must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
}

function generateTempPassword(length = 12) {
  return crypto.randomBytes(18).toString("base64url").slice(0, length);
}

function normalizeUsernamePart(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function hashResetToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function sendPasswordResetNotification(user: any, rawToken: string, expiresAt: Date) {
  const emailWebhookUrl = String(process.env.PASSWORD_RESET_EMAIL_WEBHOOK_URL ?? "").trim();
  const smsWebhookUrl = String(process.env.PASSWORD_RESET_SMS_WEBHOOK_URL ?? "").trim();

  const resetLinkTemplate = String(process.env.PASSWORD_RESET_URL_TEMPLATE ?? "").trim();
  const resetLink = resetLinkTemplate
    ? resetLinkTemplate.replace("{token}", encodeURIComponent(rawToken))
    : "";

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  const recipients = {
    email: String(user.email ?? "").trim(),
    phone:
      String(
        user.phone_number ??
          user.mobile_number ??
          user.contact_number ??
          user.phone ??
          "",
      ).trim(),
  };

  const jobs: Promise<Response>[] = [];

  if (emailWebhookUrl && recipients.email) {
    jobs.push(
      fetch(emailWebhookUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          channel: "email",
          to: recipients.email,
          user_id: user.user_id,
          username: user.username,
          name: fullName,
          token: rawToken,
          expires_at: expiresAt.toISOString(),
          reset_link: resetLink,
        }),
      }),
    );
  }

  if (smsWebhookUrl && recipients.phone) {
    jobs.push(
      fetch(smsWebhookUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          channel: "sms",
          to: recipients.phone,
          user_id: user.user_id,
          username: user.username,
          name: fullName,
          token: rawToken,
          expires_at: expiresAt.toISOString(),
          reset_link: resetLink,
        }),
      }),
    );
  }

  if (jobs.length === 0) {
    console.warn("Password reset notification skipped: no webhook/recipient configured.");
    return;
  }

  const results = await Promise.allSettled(jobs);
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Password reset notification failed:", result.reason);
    } else if (!result.value.ok) {
      console.error("Password reset notification failed with status:", result.value.status);
    }
  }
}

async function generateUsername(first: string, last: string, school_id: string, trx: Knex.Transaction) {
  const baseUsername = `${normalizeUsernamePart(first)}.${normalizeUsernamePart(last)}.${school_id}`.slice(0, 50);

  let username = baseUsername;
  let suffix = 1;

  while (true) {
    const exists = await trx("tb_user").where({ username }).first();
    if (!exists) return username;

    suffix += 1;
    username = `${baseUsername}.${suffix}`.slice(0, 50);
  }
}

function validateSchoolId(raw: any) {
  const schoolId = String(raw ?? "").trim();

  const schoolIdPattern = /^\d{9}$/; // exactly 9 digits
  if (!schoolIdPattern.test(schoolId)) {
    throw new Error("School ID must be in the format YYYYXXXXX (9 digits), e.g. 2023XXXXX");
  }

  const yearPart = parseInt(schoolId.slice(0, 4), 10);
  if (Number.isNaN(yearPart) || yearPart < 2000 || yearPart > 2099) {
    throw new Error("School ID must start with a valid year (YYYY), e.g. 2023XXXXX");
  }

  return schoolId;
}

async function uniquenessChecks(trx: Knex.Transaction, school_id: string, email: string) {
  const existingSchool = await trx("tb_user").where({ school_id }).first();
  if (existingSchool) throw new Error("School ID already exists");

  const existingEmail = await trx("tb_user").where({ email }).first();
  if (existingEmail) throw new Error("Email already exists");
}

/**
 * GET /auth/get-user-type
 * @returns "student" | "faculty" | "system_admin" | "faculty_admin"
 */
export async function getUserType(user_id: string) {
  const user = await tb_user().where({ user_id }).first();
  if (!user) throw new Error("User not found");
  const groups = await db("tb_user_group as ug")
    .join("tb_group as g", "ug.group_id", "g.group_id")
    .where("ug.user_id", user_id)
    .select("g.name");
  const roleSet = new Set(groups.map((g: any) => g.name));
  if (roleSet.has("system_admin")) return "system_admin";
  if (roleSet.has("faculty_admin")) return "faculty_admin";
  if (roleSet.has("faculty")) return "faculty";
  if (roleSet.has("student")) return "student";
  throw new Error("User has no role assigned");
}

/**
 * POST /auth/register/student
 */
export async function registerStudent(action_user_id: string, data: RegisterStudentDTO) {
  return db.transaction(async (trx) => {
    const school_id = validateSchoolId(data.school_id);

    const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorContext(action_user_id, trx);

    // Validate required fields
    if (!data.first_name || !data.last_name || !data.email) {
      throw new Error("first_name, last_name and email are required");
    }
    if (!data.course_id || !data.year_level) {
      throw new Error("course_id and year_level are required");
    }

    // Faculty admin can only create students inside their dept (via course.department_id)
    if (isFacultyAdmin && !isSystemAdmin) {
      const course = await trx("tb_course").where({ course_id: data.course_id }).first();
      if (!course) throw new Error("Invalid course_id");
      if (course.department_id !== actorDept) throw new Error("Cannot provision student outside your department");
    }

    await uniquenessChecks(trx, school_id, data.email);

    // Role group
    const group = await trx("tb_group").where({ name: "student" }).first();
    if (!group) throw new Error("Role not found: student");

    // Create user
    const user_id = uuidv4();
    const username = await generateUsername(data.first_name, data.last_name, school_id, trx);
    const tempPassword = generateTempPassword();
    const password_hash = await bcrypt.hash(tempPassword, SALT_ROUNDS);

    await trx("tb_user").insert({
      user_id,
      school_id,
      username,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      password_hash,
      must_change_password: true,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
      profile_photo_url: data.profile_photo_url ?? "/uploads/profile/student/student_default.png",
    });

    // Assign group
    await trx("tb_user_group").insert({
      user_id,
      group_id: group.group_id,
      created_at: new Date(),
    });

    // Create student profile
    await trx("tb_student").insert({
      student_id: uuidv4(),
      user_id,
      course_id: data.course_id,
      year_level: data.year_level,
      created_at: new Date(),
    });

    return {
      user: { user_id, school_id, username, email: data.email, role: "student" },
      tempPassword,
    };
  });
}

/**
 * POST /auth/register/faculty
 */
export async function registerFaculty(action_user_id: string, data: RegisterFacultyDTO) {
  return db.transaction(async (trx) => {
    const school_id = validateSchoolId(data.school_id);

    const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorContext(action_user_id, trx);

    // Validate required fields
    if (!data.first_name || !data.last_name || !data.email) {
      throw new Error("first_name, last_name and email are required");
    }
    if (!data.department_id) throw new Error("department_id is required");

    // Faculty admin can only create faculty inside their department
    if (isFacultyAdmin && !isSystemAdmin) {
      if (data.department_id !== actorDept) throw new Error("Cannot create faculty in another department");
    }

    await uniquenessChecks(trx, school_id, data.email);

    // Role group
    const group = await trx("tb_group").where({ name: "faculty" }).first();
    if (!group) throw new Error("Role not found: faculty");

    // Create user
    const user_id = uuidv4();
    const username = await generateUsername(data.first_name, data.last_name, school_id, trx);
    const tempPassword = generateTempPassword();
    const password_hash = await bcrypt.hash(tempPassword, SALT_ROUNDS);

    await trx("tb_user").insert({
      user_id,
      school_id,
      username,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      password_hash,
      must_change_password: true,
      is_active: true,
      profile_photo_url: data.profile_photo_url ?? "/uploads/profile/faculty/faculty_default.png",
      created_at: new Date(),
      updated_at: new Date(),
    });

    // Assign group
    await trx("tb_user_group").insert({
      user_id,
      group_id: group.group_id,
      created_at: new Date(),
    });

    // Create faculty profile
    await trx("tb_faculty").insert({
      faculty_id: uuidv4(),
      user_id,
      department_id: data.department_id,
      created_at: new Date(),
    });

    return {
      user: { user_id, school_id, username, email: data.email, role: "faculty" },
      tempPassword,
    };
  });
}
export async function login(data: LoginDTO) {
  const identifier = String(data?.identifier ?? "").trim();
  const password = String(data?.password ?? "");
  if (!identifier || !password) throw new Error("Invalid username/email or password");

  const user = await tb_user()
    .where("username", identifier)
    .orWhere("email", identifier)
    .first();

  if (!user) throw new Error("Invalid username/email or password");

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) throw new Error("Invalid username/email or password");

  // Checked after the password so this message can't be used to probe which accounts exist.
  if (!user.is_active) throw new Error("User is deactivated");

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
    // MySQL returns booleans as 0/1, so `=== true` was always false here.
    must_change_password: Boolean(user.must_change_password),
  };
}

export async function forgotPassword(data: { identifier: string }) {
  const identifier = String(data?.identifier ?? "").trim();
  if (!identifier) throw new Error("identifier is required");

  const genericResponse = {
    success: true,
    message: "If the account exists, a reset link has been generated.",
  };

  const user = await tb_user()
    .where("username", identifier)
    .orWhere("email", identifier)
    .first();

  if (!user || !user.is_active) {
    return genericResponse;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  const expires_at = new Date(Date.now() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000);

  await tb_user()
    .where({ user_id: user.user_id })
    .update({
      password_reset_token: tokenHash,
      password_reset_expires_at: expires_at,
      updated_at: new Date(),
    });

  // Only expose the raw token when explicitly running in development.
  // (Previously any NODE_ENV other than "production" — including unset — leaked it,
  // which would let anyone reset any account's password.)
  if (process.env.NODE_ENV === "development") {
    return { ...genericResponse, reset_token: rawToken, expires_at };
  }

  await sendPasswordResetNotification(user, rawToken, expires_at);

  return genericResponse;
}

export async function resetForgottenPassword(data: { token: string; new_password: string }) {
  const token = String(data?.token ?? "").trim();
  const newPassword = String(data?.new_password ?? "");

  if (!token) throw new Error("token is required");
  assertPasswordStrength(newPassword);

  const tokenHash = hashResetToken(token);
  const user = await tb_user()
    .where({ password_reset_token: tokenHash })
    .andWhere("password_reset_expires_at", ">", new Date())
    .first();

  if (!user) throw new Error("Invalid or expired reset token");

  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await db.transaction(async (trx) => {
    await trx("tb_user")
      .where({ user_id: user.user_id })
      .update({
        password_hash: newHash,
        must_change_password: false,
        password_changed_at: new Date(),
        password_reset_token: null,
        password_reset_expires_at: null,
        updated_at: new Date(),
      });

    await trx("tb_auth_token").where({ user_id: user.user_id }).del();
  });

  return { success: true, message: "Password reset successful. Please log in again." };
}

export async function changePassword(data: {
  user_id: string;
  old_password: string;
  new_password: string;
}) {
  const oldPassword = String(data.old_password ?? "");
  const newPassword = String(data.new_password ?? "");
  if (!oldPassword) throw new Error("old_password is required");
  assertPasswordStrength(newPassword);

  const user = await tb_user().where({ user_id: data.user_id }).first();
  if (!user) throw new Error("User not found");

  const match = await bcrypt.compare(oldPassword, user.password_hash);
  if (!match) throw new Error("Password Incorrect");

  const new_hash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await tb_user().where({ user_id: data.user_id }).update({
    password_hash: new_hash,
    must_change_password: false, 
    password_changed_at: new Date(),
    updated_at: new Date(),
  });
  return { message: "Password changed successfully" };
}


export async function logout(token: string) {
  const deleted = await db("tb_auth_token")
    .where({ token })
    .del();

  if (!deleted) {
    return { success: false, message: "Token not found or already logged out" };
  }

  return { success: true, message: "Logged out successfully" };
}

export async function logoutAll(user_id: string) {
  const deleted = await db("tb_auth_token")
    .where({ user_id })
    .del();

  return {
    success: true,
    message: "All sessions revoked",
    sessions_revoked: deleted
  };
}
