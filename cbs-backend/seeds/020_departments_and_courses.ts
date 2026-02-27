import type { Knex } from "knex";
import { v4 as uuidv4 } from "uuid";

export async function seed(knex: Knex): Promise<void> {


await knex("tb_course").del();
await knex("tb_department").del();


  const CEAT = { department_id: uuidv4(), name: "College of Engineering, Architecture and Technology", abbreviation: "CEAT" };
  const CHS  = { department_id: uuidv4(), name: "College of Health Sciences", abbreviation: "CHS" };
  

  await knex("tb_department").insert([CEAT]);
 await knex("tb_department").insert([CHS]);
  await knex("tb_course").insert([
    { course_id: uuidv4(), department_id: CEAT.department_id, name: "BS Computer Science", abbreviation: "BSCS" },
    { course_id: uuidv4(), department_id: CEAT.department_id, name: "BS Information Technology", abbreviation: "BSIT" },
    { course_id: uuidv4(), department_id: CEAT.department_id, name: "BS Civil Engineering", abbreviation: "BSCE" },
    { course_id: uuidv4(), department_id: CHS.department_id, name: "BS Nursing", abbreviation: "BSN" },
    { course_id: uuidv4(), department_id: CHS.department_id, name: "BS Medical Laboratory Science", abbreviation: "BSMedTech" },
  ]);
}
