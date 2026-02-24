import bcrypt from "bcrypt";
import  crypto  from "crypto";
import { v4 as uuidv4 } from "uuid";
import db, { tb_auth_token, tb_user} from "../db";
import { RegisterDTO, LoginDTO } from "./auth.type";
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

// action_user: system_admin or faculty_admin

export async function registerUser(
  action_user_id: string,
  data :RegisterDTO
){
  return db.transaction(async (trx) =>{
  // school ID validation
  const schoolId = String(data.school_id ?? "").trim();

    const schoolIdPattern = /^\d{9}$/; // exactly 9 digits
    if (!schoolIdPattern.test(schoolId)) {
      throw new Error("School ID must be in the format YYYYXXXXX (9 digits), e.g. 2023XXXXX");
    }

    const yearPart = parseInt(schoolId.slice(0, 4), 10);
    if (Number.isNaN(yearPart) || yearPart < 2000 || yearPart > 2099) {
      throw new Error("School ID must start with a valid year (YYYY), e.g. 2023XXXXX");
    }

  // Ensures that role exists
  const group = await trx("tb_group").where({name: data.role }).first();
  if (!group) throw new Error(`Role not Found ${data.role}`);

  // is actor system admin or faculty admin
  const actorRoles = await trx("tb_user_group as ug").join("tb_group as g", "ug.group_id", "g.group_id")
  .where("ug.user_id", action_user_id)
  .select("g.name");

  const roleSet = new Set(actorRoles.map((r: any) => r.name));
  const isSystemAdmin = roleSet.has("system_admin");
  const isFacultyAdmin = roleSet.has("faculty_admin");  

  if (!isSystemAdmin && !isFacultyAdmin) throw new Error("Forbidden");
  
  
  //If actor is faculty_admin, get their department_id (must be faculty profile)

  let actorDept: string | null = null;
  if(!isSystemAdmin && isFacultyAdmin){
    const actorFaculty = await trx("tb_faculty").where({user_id: action_user_id }).first()
    if (!actorFaculty) throw new Error("Faculty profile not found for faculty admin");
    actorDept = actorFaculty.department_id;
  }
  // Validate required fields by role
  if ((data.role === "faculty" || data.role === "faculty_admin") && !data.department_id){
    throw new Error("department_id is required for faculty and faculty_admin roles");
  }
  if (data.role === "student" && (!data.course_id || !data.year_level)){
    throw new Error("course_id and year_level are required for student role");
  };

  // Scope Enforcement: faculty_admin can only create users in their dept
  if (isFacultyAdmin)
  {
    if (data.role === "faculty" || data.role === "faculty_admin"){
      if (data.department_id !== actorDept) throw new Error("Cannot create user in another department");
    }

    if (data.role === "student"){
      const course = await trx("tb_course").where({course_id: data.course_id}).first();
      if (!course) throw new Error("Invalid course_id");
      if (course.department_id !== actorDept) throw new Error("Cannot provision student outside your department");
    }
  }

  //  Uniqueness checks
    const existingSchool = await trx("tb_user").where({ school_id: data.school_id }).first();
    if (existingSchool) throw new Error("School ID already exists");

    const existingEmail = await trx("tb_user").where({ email: data.email }).first();
    if (existingEmail) throw new Error("Email already exists");

    // Create tb_user
    const user_id = uuidv4();
    const username = await generateUsername(data.first_name, data.last_name, data.school_id);
    const tempPassword = generateTempPassword();
    const password_hash = await bcrypt.hash( tempPassword, SALT_ROUNDS);


    await trx("tb_user").insert({
      user_id,
      school_id: data.school_id,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      password_hash,
      must_change_password: true,
      created_at: new Date(),
      updated_at: new Date(),

    });

     //  Assign role group
    await trx("tb_user_group").insert({
      user_id,
      group_id: group.group_id,
      created_at: new Date(),
    });

    //  Create profile row
    if (data.role === "faculty" || data.role === "faculty_admin") {
      await trx("tb_faculty").insert({
        faculty_id: uuidv4(),
        user_id,
        department_id: data.department_id,
        created_at: new Date(),
      });
    }

    if (data.role === "student") {
      await trx("tb_student").insert({
        student_id: uuidv4(),
        user_id,
        course_id: data.course_id,
        year_level: data.year_level,
        created_at: new Date(),
      });
    }

    return {
      user: { user_id, school_id: data.school_id, username, email: data.email, role: data.role },
      tempPassword, // show only once to admin
    };

});
}

  

export async function login(data: LoginDTO) {
  
  const user = await tb_user()
    .where("username", data.identifier)
    .orWhere("email", data.identifier)
    .first();

  if (!user) throw new Error("Invalid username/email or password");
  if (user.is_active !== true) throw new Error("User is deactivated");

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

export async function changePassword(data: {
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

export function logout(token: string) {
  throw new Error("Function not implemented.");
}
