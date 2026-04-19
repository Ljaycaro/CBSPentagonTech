import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";

const DAY_MAP: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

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
  
  // 1. Fetch dependencies
  const students = await knex("tb_student").select("student_id");
  const schedules = await knex("tb_available_schedule").select("*");

  if (!students.length || !schedules.length) {
    console.warn("Skipping seed: Students or Schedules table empty.");
    return;
  }

  await knex("tb_appointment").del();

  const usedSlots = new Set<string>(); 
  const studentBusySlots = new Set<string>(); 
  const rows: any[] = [];

  /**
   * TIMELINE ADJUSTMENT
   * 6 months back = approx -180 days
   * 6 months forward = approx +180 days
   */
  const startOffset = -180;
  const endOffset = 180;
  const slotMinutes = 30;

  for (const s of schedules as any[]) {
    const targetDow = DAY_MAP[s.available_day];
    if (targetDow === undefined) continue;

    for (let offset = startOffset; offset <= endOffset; offset++) {
      const dateObj = new Date(now.getTime());
      dateObj.setDate(dateObj.getDate() + offset);

      // Only generate if the day of the week matches the faculty availability
      if (dateObj.getDay() !== targetDow) continue;

      const dateStr = toISODate(dateObj);
      const isPast = dateObj < now;

      const startT = parseTime(s.available_time_start);
      const endT = parseTime(s.available_time_end);

      let curH = startT.hh;
      let curM = startT.mm;

      while (curH * 60 + curM + slotMinutes <= endT.hh * 60 + endT.mm) {
        const end = addMinutes(curH, curM, slotMinutes);
        const tStart = timeStr(curH, curM);
        const tEnd = timeStr(end.h, end.m);

        // Lowered probability slightly (0.25) because 1 year of data 
        // at 40% density creates a massive amount of rows.
        if (Math.random() < 0.25) {
          const facultyKey = `${s.faculty_id}|${dateStr}|${tStart}`;
          const student = pickOne(students);
          const studentKey = `${student.student_id}|${dateStr}|${tStart}`;

          if (!usedSlots.has(facultyKey) && !studentBusySlots.has(studentKey)) {
            usedSlots.add(facultyKey);
            studentBusySlots.add(studentKey);

            let status = "pending";
            if (isPast) {
              // Past appointments should mostly be completed or rejected/cancelled
              const pastRand = Math.random();
              status = pastRand < 0.7 ? "completed" : pastRand < 0.9 ? "rejected" : "cancelled";
            } else {
              // Future appointments: Higher chance of pending or accepted
              const futureRand = Math.random();
              status = futureRand < 0.6 ? "pending" : futureRand < 0.9 ? "accepted" : "rejected";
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
              // Created at is set to 3 days before the actual appointment date
              created_at: new Date(dateObj.getTime() - (86400000 * 3)),
              updated_at: new Date(),
            });
          }
        }
        const next = addMinutes(curH, curM, slotMinutes);
        curH = next.h; curM = next.m;
      }
    }
  }

  // Column cleaning logic to prevent crashes if migrations vary
  const columns = await knex("tb_appointment").columnInfo();
  const validRows = rows.map(r => {
    const cleanRow: any = { ...r };
    if (!columns.priority) delete cleanRow.priority;
    if (!columns.topic) delete cleanRow.topic;
    if (!columns.reason) delete cleanRow.reason;
    if (!columns.notes) delete cleanRow.notes;
    return cleanRow;
  });

  await chunkInsert(knex, "tb_appointment", validRows, 1000);
  console.log(`Seeded 1-year timeline: ${validRows.length} appointments.`);
}