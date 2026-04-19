import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";

const DAY_MAP: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

const STATUSES = ["pending", "accepted", "rejected", "completed", "cancelled"];
const TOPICS = ["Consultation", "Grades", "Guidance", "Project Advice", "Personal Concern", "Thesis Defense", "Internship"];
const PRIORITIES = ["low", "medium", "medium", "medium", "high"];

const STUDENT_REASONS = [
  "I need help understanding our latest lesson.",
  "I want to clarify my quiz and exam results.",
  "I am asking for guidance on my project direction.",
  "I need consultation about my academic performance.",
  "I would like to discuss missing activities and deadlines.",
  "I need advice on how to improve in class.",
  "I want to ask feedback about my submitted work.",
  "I need support with course requirements and planning.",
];

const FACULTY_NOTES = [
  "Student is advised to review Chapter 3.",
  "Follow-up session required next week.",
  "Concerns regarding attendance were discussed.",
  "Project scope was narrowed down effectively.",
  "Student showed great improvement in understanding.",
  null,
];

// Helper functions (same as yours with slight refinements)
const toISODate = (d: Date) => d.toISOString().slice(0, 10);
const parseTime = (t: string) => {
  const [hh, mm] = t.split(":").map((x) => parseInt(x, 10));
  return { hh, mm };
};
const timeStr = (h: number, m: number) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
const addMinutes = (h: number, m: number, minutes: number) => {
  const total = h * 60 + m + minutes;
  return { h: Math.floor(total / 60), m: total % 60 };
};
const pickOne = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

async function chunkInsert(knex: Knex, table: string, rows: any[], chunkSize = 500) {
  for (let i = 0; i < rows.length; i += chunkSize) {
    await knex(table).insert(rows.slice(i, i + chunkSize));
  }
}

export async function seed(knex: Knex): Promise<void> {
  const now = new Date();
  const students = await knex("tb_student").select("student_id");
  if (!students.length) throw new Error("No students found.");

  const schedules = await knex("tb_available_schedule").select("*");
  if (!schedules.length) throw new Error("No schedules found.");

  await knex("tb_appointment").del();

  const usedSlots = new Set<string>(); 
  const studentBusySlots = new Set<string>(); // unique key: student_id|date|time_start
  const rows: any[] = [];

  // Generate data from 7 days ago to 21 days in the future
  const startOffset = -7;
  const endOffset = 21;
  const slotMinutes = 30;

  for (const s of schedules as any[]) {
    const targetDow = DAY_MAP[s.available_day];
    if (targetDow === undefined) continue;

    for (let offset = startOffset; offset <= endOffset; offset++) {
      const dateObj = new Date(now);
      dateObj.setDate(dateObj.getDate() + offset);

      if (dateObj.getDay() !== targetDow) continue;

      const dateStr = toISODate(dateObj);
      const isPast = dateObj < now && dateObj.toDateString() !== now.toDateString();

      const startT = parseTime(s.available_time_start);
      const endT = parseTime(s.available_time_end);

      let curH = startT.hh;
      let curM = startT.mm;

      while (curH * 60 + curM + slotMinutes <= endT.hh * 60 + endT.mm) {
        const end = addMinutes(curH, curM, slotMinutes);
        const tStart = timeStr(curH, curM);
        const tEnd = timeStr(end.h, end.m);

        // 40% chance of a booking to ensure a "full" looking calendar
        if (Math.random() < 0.40) {
          const facultyKey = `${s.faculty_id}|${dateStr}|${tStart}`;
          const student = pickOne(students);
          const studentKey = `${student.student_id}|${dateStr}|${tStart}`;

          if (!usedSlots.has(facultyKey) && !studentBusySlots.has(studentKey)) {
            usedSlots.add(facultyKey);
            studentBusySlots.add(studentKey);

            // Realistic Status Logic
            let status = "pending";
            if (isPast) {
              status = Math.random() < 0.8 ? "completed" : "rejected";
            } else {
              const rand = Math.random();
              status = rand < 0.5 ? "pending" : rand < 0.8 ? "accepted" : "rejected";
            }

            rows.push({
              appointment_id: uuidv4(),
              faculty_id: s.faculty_id,
              student_id: student.student_id,
              date: dateStr,
              time_start: tStart,
              time_end: tEnd,
              status,
              topic: pickOne(TOPICS),
              reason: pickOne(STUDENT_REASONS),
              notes: status === "completed" ? pickOne(FACULTY_NOTES) : null,
              priority: pickOne(PRIORITIES),
              created_at: new Date(dateObj.getTime() - 86400000 * 2), // Created 2 days before appt
              updated_at: new Date(),
            });
          }
        }
        const next = addMinutes(curH, curM, slotMinutes);
        curH = next.h; curM = next.m;
      }
    }
  }

  // Safety column checks
  const columns = await knex("tb_appointment").columnInfo();
  const validRows = rows.map(r => {
    const cleanRow: any = { ...r };
    if (!columns.priority) delete cleanRow.priority;
    if (!columns.topic) delete cleanRow.topic;
    if (!columns.reason) delete cleanRow.reason;
    if (!columns.notes) delete cleanRow.notes;
    return cleanRow;
  });

  await chunkInsert(knex, "tb_appointment", validRows, 500);
  console.log(`Successfully seeded ${validRows.length} unique appointments.`);
}
