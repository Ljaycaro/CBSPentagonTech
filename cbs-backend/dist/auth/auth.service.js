"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStudent = registerStudent;
exports.registerFaculty = registerFaculty;
exports.login = login;
exports.forgotPassword = forgotPassword;
exports.resetForgottenPassword = resetForgottenPassword;
exports.changePassword = changePassword;
exports.logout = logout;
exports.logoutAll = logoutAll;
const bcrypt_1 = __importDefault(require("bcrypt"));
const crypto_1 = __importDefault(require("crypto"));
const uuid_1 = require("uuid");
const db_1 = __importStar(require("../db"));
const TOKEN_EXPIRY_HOURS = 24;
const SALT_ROUNDS = 10;
const RESET_TOKEN_EXPIRY_MINUTES = 30;
function generateTempPassword(length = 12) {
    return crypto_1.default.randomBytes(18).toString("base64url").slice(0, length);
}
function normalizeUsernamePart(s) {
    return s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function hashResetToken(token) {
    return crypto_1.default.createHash("sha256").update(token).digest("hex");
}
async function sendPasswordResetNotification(user, rawToken, expiresAt) {
    const emailWebhookUrl = String(process.env.PASSWORD_RESET_EMAIL_WEBHOOK_URL ?? "").trim();
    const smsWebhookUrl = String(process.env.PASSWORD_RESET_SMS_WEBHOOK_URL ?? "").trim();
    const resetLinkTemplate = String(process.env.PASSWORD_RESET_URL_TEMPLATE ?? "").trim();
    const resetLink = resetLinkTemplate
        ? resetLinkTemplate.replace("{token}", encodeURIComponent(rawToken))
        : "";
    const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
    const recipients = {
        email: String(user.email ?? "").trim(),
        phone: String(user.phone_number ??
            user.mobile_number ??
            user.contact_number ??
            user.phone ??
            "").trim(),
    };
    const jobs = [];
    if (emailWebhookUrl && recipients.email) {
        jobs.push(fetch(emailWebhookUrl, {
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
        }));
    }
    if (smsWebhookUrl && recipients.phone) {
        jobs.push(fetch(smsWebhookUrl, {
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
        }));
    }
    if (jobs.length === 0) {
        console.warn("Password reset notification skipped: no webhook/recipient configured.");
        return;
    }
    const results = await Promise.allSettled(jobs);
    for (const result of results) {
        if (result.status === "rejected") {
            console.error("Password reset notification failed:", result.reason);
        }
        else if (!result.value.ok) {
            console.error("Password reset notification failed with status:", result.value.status);
        }
    }
}
async function generateUsername(first, last, school_id, trx) {
    const baseUsername = `${normalizeUsernamePart(first)}.${normalizeUsernamePart(last)}.${school_id}`.slice(0, 50);
    let username = baseUsername;
    let suffix = 1;
    while (true) {
        const exists = await trx("tb_user").where({ username }).first();
        if (!exists)
            return username;
        suffix += 1;
        username = `${baseUsername}.${suffix}`.slice(0, 50);
    }
}
function validateSchoolId(raw) {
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
async function getActorScope(trx, action_user_id) {
    const actorRoles = await trx("tb_user_group as ug")
        .join("tb_group as g", "ug.group_id", "g.group_id")
        .where("ug.user_id", action_user_id)
        .select("g.name");
    const roleSet = new Set(actorRoles.map((r) => r.name));
    const isSystemAdmin = roleSet.has("system_admin");
    const isFacultyAdmin = roleSet.has("faculty_admin");
    if (!isSystemAdmin && !isFacultyAdmin)
        throw new Error("Forbidden");
    let actorDept = null;
    if (!isSystemAdmin && isFacultyAdmin) {
        const actorFaculty = await trx("tb_faculty").where({ user_id: action_user_id }).first();
        if (!actorFaculty)
            throw new Error("Faculty profile not found for faculty admin");
        actorDept = actorFaculty.department_id;
    }
    return { isSystemAdmin, isFacultyAdmin, actorDept };
}
async function uniquenessChecks(trx, school_id, email) {
    const existingSchool = await trx("tb_user").where({ school_id }).first();
    if (existingSchool)
        throw new Error("School ID already exists");
    const existingEmail = await trx("tb_user").where({ email }).first();
    if (existingEmail)
        throw new Error("Email already exists");
}
/**
 * POST /auth/provision/student
 */
async function registerStudent(action_user_id, data) {
    return db_1.default.transaction(async (trx) => {
        const school_id = validateSchoolId(data.school_id);
        const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(trx, action_user_id);
        // Validate required fields
        if (!data.course_id || !data.year_level) {
            throw new Error("course_id and year_level are required");
        }
        // Faculty admin can only create students inside their dept (via course.department_id)
        if (isFacultyAdmin && !isSystemAdmin) {
            const course = await trx("tb_course").where({ course_id: data.course_id }).first();
            if (!course)
                throw new Error("Invalid course_id");
            if (course.department_id !== actorDept)
                throw new Error("Cannot provision student outside your department");
        }
        await uniquenessChecks(trx, school_id, data.email);
        // Role group
        const group = await trx("tb_group").where({ name: "student" }).first();
        if (!group)
            throw new Error("Role not found: student");
        // Create user
        const user_id = (0, uuid_1.v4)();
        const username = await generateUsername(data.first_name, data.last_name, school_id, trx);
        const tempPassword = generateTempPassword();
        const password_hash = await bcrypt_1.default.hash(tempPassword, SALT_ROUNDS);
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
            student_id: (0, uuid_1.v4)(),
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
 * POST /auth/provision/faculty
 */
async function registerFaculty(action_user_id, data) {
    return db_1.default.transaction(async (trx) => {
        const school_id = validateSchoolId(data.school_id);
        const { isSystemAdmin, isFacultyAdmin, actorDept } = await getActorScope(trx, action_user_id);
        // Validate required fields
        if (!data.department_id)
            throw new Error("department_id is required");
        // Faculty admin can only create faculty inside their department
        if (isFacultyAdmin && !isSystemAdmin) {
            if (data.department_id !== actorDept)
                throw new Error("Cannot create faculty in another department");
        }
        await uniquenessChecks(trx, school_id, data.email);
        // Role group
        const group = await trx("tb_group").where({ name: "faculty" }).first();
        if (!group)
            throw new Error("Role not found: faculty");
        // Create user
        const user_id = (0, uuid_1.v4)();
        const username = await generateUsername(data.first_name, data.last_name, school_id, trx);
        const tempPassword = generateTempPassword();
        const password_hash = await bcrypt_1.default.hash(tempPassword, SALT_ROUNDS);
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
            faculty_id: (0, uuid_1.v4)(),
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
async function login(data) {
    const user = await (0, db_1.tb_user)()
        .where("username", data.identifier)
        .orWhere("email", data.identifier)
        .first();
    if (!user)
        throw new Error("Invalid username/email or password");
    if (user.is_active !== 1)
        throw new Error("User is deactivated");
    const match = await bcrypt_1.default.compare(data.password, user.password_hash);
    if (!match)
        throw new Error("Invalid username/email or password");
    const token = crypto_1.default.randomBytes(32).toString("hex");
    const expires_at = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);
    await (0, db_1.tb_auth_token)().insert({
        auth_token_id: (0, uuid_1.v4)(),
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
async function forgotPassword(data) {
    const identifier = String(data.identifier ?? "").trim();
    if (!identifier)
        throw new Error("identifier is required");
    const genericResponse = {
        success: true,
        message: "If the account exists, a reset link has been generated.",
    };
    const user = await (0, db_1.tb_user)()
        .where("username", identifier)
        .orWhere("email", identifier)
        .first();
    if (!user || user.is_active !== 1) {
        return genericResponse;
    }
    const rawToken = crypto_1.default.randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(rawToken);
    const expires_at = new Date(Date.now() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000);
    await (0, db_1.tb_user)()
        .where({ user_id: user.user_id })
        .update({
        password_reset_token: tokenHash,
        password_reset_expires_at: expires_at,
        updated_at: new Date(),
    });
    if (process.env.NODE_ENV !== "production") {
        return { ...genericResponse, reset_token: rawToken, expires_at };
    }
    await sendPasswordResetNotification(user, rawToken, expires_at);
    return genericResponse;
}
async function resetForgottenPassword(data) {
    const token = String(data.token ?? "").trim();
    const newPassword = String(data.new_password ?? "");
    if (!token)
        throw new Error("token is required");
    if (newPassword.length < 8)
        throw new Error("new_password must be at least 8 characters");
    const tokenHash = hashResetToken(token);
    const user = await (0, db_1.tb_user)()
        .where({ password_reset_token: tokenHash })
        .andWhere("password_reset_expires_at", ">", new Date())
        .first();
    if (!user)
        throw new Error("Invalid or expired reset token");
    const newHash = await bcrypt_1.default.hash(newPassword, SALT_ROUNDS);
    await db_1.default.transaction(async (trx) => {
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
async function changePassword(data) {
    const user = await (0, db_1.tb_user)().where({ user_id: data.user_id }).first();
    if (!user)
        throw new Error("User not found");
    const match = await bcrypt_1.default.compare(data.old_password, user.password_hash);
    if (!match)
        throw new Error("Password Incorrect");
    const new_hash = await bcrypt_1.default.hash(data.new_password, SALT_ROUNDS);
    await (0, db_1.tb_user)().where({ user_id: data.user_id }).update({
        password_hash: new_hash,
        must_change_password: false,
        password_changed_at: new Date(),
        updated_at: new Date(),
    });
    return { message: "Password changed successfully" };
}
async function logout(token) {
    const deleted = await (0, db_1.default)("tb_auth_token")
        .where({ token })
        .del();
    if (!deleted) {
        return { success: false, message: "Token not found or already logged out" };
    }
    return { success: true, message: "Logged out successfully" };
}
async function logoutAll(user_id) {
    const deleted = await (0, db_1.default)("tb_auth_token")
        .where({ user_id })
        .del();
    return {
        success: true,
        message: "All sessions revoked",
        sessions_revoked: deleted
    };
}
//# sourceMappingURL=auth.service.js.map