import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";

const DAY_MAP: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function parseTime(t: string) {
  // "HH:MM:SS"
  const [hh, mm] = t.split(":").map((x) => parseInt(x, 10));
  return { hh, mm };
}

function timeStr(h: number, m: number) {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
}

function addMinutes(h: number, m: number, minutes: number) {
  const total = h * 60 + m + minutes;
  return { h: Math.floor(total / 60), m: total % 60 };
}

function pickOne<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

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

async function chunkInsert(knex: Knex, table: string, rows: any[], chunkSize = 500) {
  for (let i = 0; i < rows.length; i += chunkSize) {
    await knex(table).insert(rows.slice(i, i + chunkSize));
  }
}

export async function seed(knex: Knex): Promise<void> {
  const now = new Date();

  const students = await knex("tb_student").select("student_id");
  if (!students.length) throw new Error("No students found. Run student seed first.");

  const schedules = await knex("tb_available_schedule").select(
    "faculty_id",
    "available_day",
    "available_time_start",
    "available_time_end"
  );
  if (!schedules.length) throw new Error("No schedules found. Run schedule seed first.");

  // Dev reset: clear appointments only
  await knex("tb_appointment").del();

  // Deduplicate schedules in case you accidentally inserted duplicates
  const seenSchedule = new Set<string>();
  const uniqueSchedules = schedules.filter((s: any) => {
    const key = `${s.faculty_id}|${s.available_day}|${s.available_time_start}|${s.available_time_end}`;
    if (seenSchedule.has(key)) return false;
    seenSchedule.add(key);
    return true;
  });

  const daysToGenerate = 14;   // next 14 days
  const slotMinutes = 30;      // 30-min slots
  const bookProbability = 0.35; // 35% chance each slot is booked

  const usedSlots = new Set<string>(); // faculty|date|start|end (matches your UNIQUE)
  const rows: any[] = [];

  for (const s of uniqueSchedules as any[]) {
    const targetDow = DAY_MAP[s.available_day];
    if (targetDow === undefined) continue;

    for (let offset = 0; offset < daysToGenerate; offset++) {
      const dateObj = new Date(now);
      dateObj.setDate(dateObj.getDate() + offset);

      if (dateObj.getDay() !== targetDow) continue;

      const date = toISODate(dateObj);

      const startT = parseTime(s.available_time_start);
      const endT = parseTime(s.available_time_end);

      let curH = startT.hh;
      let curM = startT.mm;

      while (curH * 60 + curM + slotMinutes <= endT.hh * 60 + endT.mm) {
        const end = addMinutes(curH, curM, slotMinutes);

        const time_start = timeStr(curH, curM);
        const time_end = timeStr(end.h, end.m);

        // Decide whether to book this slot
        if (Math.random() < bookProbability) {
          const uniqueKey = `${s.faculty_id}|${date}|${time_start}|${time_end}`;

          // Prevent duplicates before inserting
          if (!usedSlots.has(uniqueKey)) {
            usedSlots.add(uniqueKey);

            const student = pickOne(students);

            rows.push({
              appointment_id: uuidv4(),
              faculty_id: s.faculty_id,
              student_id: student.student_id,
              date,
              time_start,
              time_end,
              status: "pending",
              topic: pickOne(["Consultation", "Grades", "Guidance", "Project Advice", "Personal Concern"]),
              reason: pickOne(STUDENT_REASONS),
              notes: null,
              priority: Math.random() < 0.12 ? "high" : "medium",
              created_at: new Date(),
              updated_at: new Date(),
            });
          }
        }

        const next = addMinutes(curH, curM, slotMinutes);
        curH = next.h;
        curM = next.m;
      }
    }
  }

  // In case your table doesn't have these optional columns, remove them safely
  const hasUrgent = await knex.schema.hasColumn("tb_appointment", "is_urgent");
  const hasPriority = await knex.schema.hasColumn("tb_appointment", "priority");
  const hasTopic = await knex.schema.hasColumn("tb_appointment", "topic");
  const hasReason = await knex.schema.hasColumn("tb_appointment", "reason");
  const hasNotes = await knex.schema.hasColumn("tb_appointment", "notes");

  for (const r of rows) {
    if (hasPriority) {
      delete r.is_urgent;
    } else if (!hasUrgent) {
      delete r.is_urgent;
    } else {
      r.is_urgent = r.priority === "high";
      delete r.priority;
    }

    if (!hasPriority) delete r.priority;
    if (!hasTopic) delete r.topic;
    if (!hasReason) delete r.reason;
    if (!hasNotes) delete r.notes;
  }

  // Insert in chunks (no raw SQL)
  await chunkInsert(knex, "tb_appointment", rows, 500);

  console.log(`Seeded ${rows.length} appointments (deduped).`);
}
