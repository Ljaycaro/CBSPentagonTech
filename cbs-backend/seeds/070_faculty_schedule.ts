import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";

function timeStr(h: number, m: number) {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
}

export async function seed(knex: Knex): Promise<void> {
  const now = new Date();
  const faculty = await knex("tb_faculty").select("faculty_id");
  if (!faculty.length) throw new Error("No faculty found. Seed faculty first.");

  // dev reset: clear schedules only
  await knex("tb_available_schedule").del();

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  const rows: any[] = [];

  for (const f of faculty) {
    for (const day of days) {
      // Randomly decide 1 or 2 blocks in a day
      const blocks = Math.random() < 0.35 ? 2 : 1;

      // Block A: morning
      rows.push({
        available_schedule_id: uuidv4(),
        faculty_id: f.faculty_id,
        available_day: day,
        available_time_start: timeStr(9, 0),
        available_time_end: timeStr(12, 0),
        created_at: now,
      });

      if (blocks === 2) {
        // Block B: afternoon
        rows.push({
          available_schedule_id: uuidv4(),
          faculty_id: f.faculty_id,
          available_day: day,
          available_time_start: timeStr(13, 0),
          available_time_end: timeStr(16, 0),
          created_at: now,
        });
      }
    }
  }

  await knex("tb_available_schedule").insert(rows);
  console.log(`Seeded ${rows.length} weekly availability rows.`);
}