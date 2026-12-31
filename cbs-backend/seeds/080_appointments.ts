import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";
import { nowLocalTime, toLocalDateString } from "../src/utils/date";

/**
 * A realistic term: about four months of history plus three weeks of upcoming
 * bookings, inside each faculty member's weekly availability.
 */
const PAST_DAYS = 120;
const FUTURE_DAYS = 21;
const HOLIDAYS = ["12-25", "01-01"]; // MM-DD

const TOPICS: { topic: string; reason: string; note: string }[] = [
  { topic: "Grades", reason: "I want to clarify my quiz and exam results.", note: "Went through the scores and agreed on what to review." },
  { topic: "Project Advice", reason: "I need guidance on the direction of our project.", note: "Project scope was narrowed down." },
  { topic: "Thesis Consultation", reason: "I would like feedback on our thesis chapter.", note: "Revisions to the methodology were requested." },
  { topic: "Lesson Clarification", reason: "I need help understanding the latest lesson.", note: "Advised to review the chapter and try the exercises." },
  { topic: "Missed Activities", reason: "I would like to discuss missed activities and deadlines.", note: "Make-up work and a new deadline were agreed." },
  { topic: "Internship", reason: "I have questions about my internship requirements.", note: "Checked the requirements still to be submitted." },
  { topic: "Academic Guidance", reason: "I need advice on how to improve in class.", note: "Set a study plan and a follow-up." },
];

// more students ask for help in October (midterms) and December (finals)
const MONTH_DEMAND: Record<number, number> = { 2: 1.2, 4: 1.2, 9: 1.3, 11: 1.35 };

const pickOne = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:00`;

export async function seed(knex: Knex): Promise<void> {
  const students = await knex("tb_student as s")
    .join("tb_course as c", "s.course_id", "c.course_id")
    .select("s.student_id", "c.department_id");
  const schedules = await knex("tb_available_schedule as a")
    .join("tb_faculty as f", "a.faculty_id", "f.faculty_id")
    .select("a.*", "f.department_id");

  if (!students.length || !schedules.length) {
    console.warn("Skipping seed: Students or Schedules table empty.");
    return;
  }

  await knex("tb_appointment").del();

  const now = new Date();
  const today = toLocalDateString(now);
  const time = nowLocalTime();
  const studentBusy = new Set<string>();
  const rows: any[] = [];
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let offset = -PAST_DAYS; offset <= FUTURE_DAYS; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const date = toLocalDateString(day);
    if (HOLIDAYS.includes(date.slice(5))) continue;

    // upcoming weeks fill up gradually: the further out, the fewer bookings
    const lead = offset > 0 ? Math.max(0.25, 1 - offset / 24) : 1;
    const chance = 0.13 * (MONTH_DEMAND[day.getMonth()] ?? 1) * lead;

    for (const block of schedules.filter((s: any) => s.available_day === days[day.getDay()])) {
      const classmates = students.filter((s: any) => s.department_id === block.department_id);
      const end = toMinutes(block.available_time_end);

      for (let start = toMinutes(block.available_time_start); start + 30 <= end; start += 30) {
        if (!classmates.length || Math.random() >= chance) continue;

        const student = pickOne(classmates);
        const studentKey = `${student.student_id}|${date}|${start}`;
        if (studentBusy.has(studentKey)) continue;
        studentBusy.add(studentKey);

        const isPast = date < today || (date === today && toTime(start + 30) <= time);
        const roll = Math.random();
        const status = isPast
          ? roll < 0.83 ? "completed" : roll < 0.91 ? "cancelled" : "rejected"
          : roll < 0.55 ? "accepted" : roll < 0.94 ? "pending" : "rejected";

        const { topic, reason, note } = pickOne(TOPICS);
        // booked one to seven days ahead, never later than now
        const booked = new Date(Math.min(now.getTime(), day.getTime() - 86400000 * (1 + Math.floor(Math.random() * 7))));

        rows.push({
          appointment_id: uuidv4(),
          faculty_id: block.faculty_id,
          student_id: student.student_id,
          date,
          time_start: toTime(start),
          time_end: toTime(start + 30),
          status,
          topic,
          reason,
          notes: status === "completed" ? note : null,
          priority: pickOne(["low", "low", "medium", "medium", "medium", "high"]),
          created_at: booked,
          updated_at: booked,
        });
      }
    }
  }

  await knex.batchInsert("tb_appointment", rows, 500);
  console.log(`Seeded ${rows.length} appointments.`);
}
