import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";
import { todayLocal, addDays, toDateKey } from "../src/utils/date";

const FROM_STUDENT = [
  "Very helpful consultation, thank you.",
  "The topic was explained clearly and patiently.",
  "I still need clarification on some parts.",
  "The session was short but productive.",
  "The discussion helped me understand the subject better.",
  "I hope the next session can go deeper into the topic.",
];

const FROM_FACULTY = [
  "Came prepared with clear questions.",
  "Showed good progress since our last meeting.",
  "Please review the material before the follow-up.",
  "Productive discussion. Keep up the effort.",
  "Submit the revised draft before we meet again.",
];

const pickOne = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export async function seed(knex: Knex): Promise<void> {
  await knex("tb_feedback").del();

  // feedback only exists for consultations that actually happened
  const appointments = await knex("tb_appointment as a")
    .join("tb_student as s", "a.student_id", "s.student_id")
    .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
    .where("a.status", "completed")
    .select("a.appointment_id", "a.date", "s.user_id as student_user_id", "f.user_id as faculty_user_id");

  const today = todayLocal();
  const rows = appointments
    .filter(() => Math.random() < 0.6)
    .map((appt: any) => {
      const fromStudent = Math.random() < 0.7;
      // written the same day or up to two days later, but never in the future
      const later = addDays(toDateKey(appt.date), Math.floor(Math.random() * 3));
      const date_given = later > today ? today : later;

      return {
        feedback_id: uuidv4(),
        appointment_id: appt.appointment_id,
        sender_id: fromStudent ? appt.student_user_id : appt.faculty_user_id,
        receiver_id: fromStudent ? appt.faculty_user_id : appt.student_user_id,
        feedback_text: pickOne(fromStudent ? FROM_STUDENT : FROM_FACULTY),
        date_given,
        created_at: new Date(),
      };
    });

  if (rows.length) await knex.batchInsert("tb_feedback", rows, 500);
  console.log(`Seeded ${rows.length} feedback records.`);
}
