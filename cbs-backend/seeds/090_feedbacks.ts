import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";

const SAMPLE_FEEDBACKS = [
  "Very helpful consultation.",
  "Explained the topic clearly and patiently.",
  "I still need clarification on some parts.",
  "The session was short but productive.",
  "Looking forward to the next meeting.",
  "The discussion helped me understand the subject better.",
  "I hope future sessions can go deeper into the topic.",
  "The faculty was accommodating and kind.",
  "There were some technical difficulties but overall good.",
  "Very informative session."
];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDateWithinLast30Days(): string {
  const now = new Date();
  const daysAgo = Math.floor(Math.random() * 30);
  now.setDate(now.getDate() - daysAgo);
  return now.toISOString().split("T")[0]; // YYYY-MM-DD
}

export async function seed(knex: Knex): Promise<void> {

  // Clear old feedback first
  await knex("tb_feedback").del();

  // Get all appointments
  const appointments = await knex("tb_appointment").select("*");

  if (!appointments.length) {
    console.log("No appointments found. Skipping feedback seed.");
    return;
  }

  const feedbackRows: any[] = [];

  for (const appt of appointments) {
    // Get student + faculty user_ids
    const student = await knex("tb_student")
      .where({ student_id: appt.student_id })
      .first();

    const faculty = await knex("tb_faculty")
      .where({ faculty_id: appt.faculty_id })
      .first();

    if (!student || !faculty) continue;

    const studentUser = await knex("tb_user")
      .where({ user_id: student.user_id })
      .first();

    const facultyUser = await knex("tb_user")
      .where({ user_id: faculty.user_id })
      .first();

    if (!studentUser || !facultyUser) continue;

    // Randomly decide if feedback exists for this appointment
    const shouldCreateFeedback = Math.random() > 0.3; // 70% chance

    if (!shouldCreateFeedback) continue;

    // Randomly decide who sends feedback
    const senderIsStudent = Math.random() > 0.5;

    const sender_id = senderIsStudent
      ? studentUser.user_id
      : facultyUser.user_id;

    const receiver_id = senderIsStudent
      ? facultyUser.user_id
      : studentUser.user_id;

    feedbackRows.push({
      feedback_id: uuidv4(),
      appointment_id: appt.appointment_id,
      sender_id,
      receiver_id,
      feedback_text: randomItem(SAMPLE_FEEDBACKS),
      date_given: randomDateWithinLast30Days(),
      created_at: new Date(),
    });
  }

  if (feedbackRows.length) {
    await knex("tb_feedback").insert(feedbackRows);
  }

  console.log(`Seeded ${feedbackRows.length} feedback records.`);
}