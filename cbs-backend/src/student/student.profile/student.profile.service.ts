import db from "../../db";
import { nowLocalTime, todayLocal } from "../../utils/date";
import { v4 as uuidv4 } from "uuid";

const EDITABLE_ATTRIBUTE_KEYS = ["contact_number", "gender", "age"];

function normalizeOptionalString(value: any) {
  const raw = String(value ?? "").trim();
  return raw || null;
}

function ensureValidEmail(value: string | null) {
  if (!value) return value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new Error("email must be a valid email address");
  }
  return value;
}

async function getActorStudent(actor_user_id: string) {
  const student = await db("tb_student as s")
    .join("tb_user as u", "s.user_id", "u.user_id")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .join("tb_department as d", "c.department_id", "d.department_id")
    .where("s.user_id", actor_user_id)
    .select(
      "s.student_id",
      "s.course_id",
      "s.year_level",
      "u.user_id",
      "u.school_id",
      "u.username",
      "u.first_name",
      "u.last_name",
      "u.email",
      "u.profile_photo_url",
      "c.name as course_name",
      "c.abbreviation as course_abbreviation",
      "d.department_id",
      "d.name as department_name",
      "d.abbreviation as department_abbreviation"
    )
    .first();

  if (!student) throw new Error("Student profile not found");
  return student;
}

async function getStudentAttributes(user_id: string) {
  const rows = await db("tb_user_attribute")
    .where({ user_id })
    .select("attribute_key", "attribute_value");

  const attributes: Record<string, string> = {};
  for (const row of rows as any[]) {
    attributes[row.attribute_key] = row.attribute_value;
  }

  return attributes;
}

export async function getStudentProfile(actor_user_id: string) {
  const student = await getActorStudent(actor_user_id);
  const attributes = await getStudentAttributes(student.user_id);

  const [upcomingRow, historyRow, sentFeedbackRow, receivedFeedbackRow] = await Promise.all([
    db("tb_appointment")
      .where({ student_id: student.student_id })
      .whereIn("status", ["pending", "accepted", "confirmed", "rescheduled", "in_progress"])
      .andWhere((qb: any) => {
        qb.where("date", ">", todayLocal())
          .orWhere((sameDay: any) => {
            sameDay.where("date", todayLocal()).andWhere("time_start", ">=", nowLocalTime());
          });
      })
      .count<{ total: any }>({ total: "*" })
      .first(),
    db("tb_appointment")
      .where({ student_id: student.student_id })
      .andWhere((qb: any) => {
        qb.where("date", "<", todayLocal())
          .orWhereIn("status", ["completed", "finished", "rejected", "cancelled"]);
      })
      .count<{ total: any }>({ total: "*" })
      .first(),
    db("tb_feedback")
      .where({ sender_id: student.user_id })
      .count<{ total: any }>({ total: "*" })
      .first(),
    db("tb_feedback")
      .where({ receiver_id: student.user_id })
      .count<{ total: any }>({ total: "*" })
      .first(),
  ]);

  return {
    student: {
      student_id: student.student_id,
      user_id: student.user_id,
      school_id: student.school_id,
      username: student.username,
      first_name: student.first_name,
      last_name: student.last_name,
      full_name: `${student.first_name} ${student.last_name}`,
      email: student.email,
      profile_photo_url: student.profile_photo_url,
      course: {
        course_id: student.course_id,
        name: student.course_name,
        abbreviation: student.course_abbreviation,
      },
      year_level: student.year_level,
      program_label: `${student.course_abbreviation}-${student.year_level}`,
      department: {
        department_id: student.department_id,
        name: student.department_name,
        abbreviation: student.department_abbreviation,
      },
    },
    attributes,
    counters: {
      upcoming_appointments: Number(upcomingRow?.total ?? 0),
      appointment_history: Number(historyRow?.total ?? 0),
      feedbacks_sent: Number(sentFeedbackRow?.total ?? 0),
      feedbacks_received: Number(receivedFeedbackRow?.total ?? 0),
    },
    actions: {
      edit_profile_url: "/student/profile",
      history_url: "/student/appointments/history",
      feedbacks_url: "/student/feedbacks",
      received_feedbacks_url: "/student/feedbacks/received",
      logout_url: "/auth/logout",
    },
  };
}

export async function updateStudentProfile(
  actor_user_id: string,
  body: {
    first_name?: string;
    last_name?: string;
    email?: string;
    profile_photo_url?: string | null;
    contact_number?: string | null;
    gender?: string | null;
    age?: string | null;
  }
) {
  const student = await getActorStudent(actor_user_id);

  const userUpdate: Record<string, string | Date | null> = {
    updated_at: new Date(),
  };

  const first_name = normalizeOptionalString(body.first_name);
  const last_name = normalizeOptionalString(body.last_name);
  const email = ensureValidEmail(normalizeOptionalString(body.email));
  const profile_photo_url = normalizeOptionalString(body.profile_photo_url);

  if (first_name) userUpdate.first_name = first_name;
  if (last_name) userUpdate.last_name = last_name;
  if (email) userUpdate.email = email;
  if (body.profile_photo_url !== undefined) userUpdate.profile_photo_url = profile_photo_url;

  const attributeUpdates = EDITABLE_ATTRIBUTE_KEYS
    .filter((key) => Object.prototype.hasOwnProperty.call(body, key))
    .map((key) => ({
      key,
      value: normalizeOptionalString((body as any)[key]),
    }));

  await db.transaction(async (trx) => {
    if (Object.keys(userUpdate).length > 1) {
      await trx("tb_user").where({ user_id: student.user_id }).update(userUpdate);
    }

    for (const attribute of attributeUpdates) {
      const existing = await trx("tb_user_attribute")
        .where({ user_id: student.user_id, attribute_key: attribute.key })
        .first();

      if (!attribute.value) {
        if (existing) {
          await trx("tb_user_attribute")
            .where({ user_id: student.user_id, attribute_key: attribute.key })
            .del();
        }
        continue;
      }

      if (existing) {
        await trx("tb_user_attribute")
          .where({ user_id: student.user_id, attribute_key: attribute.key })
          .update({ attribute_value: attribute.value });
      } else {
        await trx("tb_user_attribute").insert({
          attribute_id: uuidv4(),
          user_id: student.user_id,
          attribute_key: attribute.key,
          attribute_value: attribute.value,
          created_at: new Date(),
        });
      }
    }
  });

  return getStudentProfile(actor_user_id);
}
