
import type { Knex } from "knex";

import { v4 as uuidv4 } from "uuid";


export async function seed(knex: Knex): Promise<void> {
    // Deletes ALL existing entries
    await knex("tb_group_permission").del();
    await knex("tb_group").del();
    await knex("tb_user_group").del();
    await knex("tb_permission").del();


      const groups = [
    { group_id: uuidv4(), name: "system_admin", description: "Full system access" },
    { group_id: uuidv4(), name: "faculty_admin", description: "Department admin" },
    { group_id: uuidv4(), name: "faculty", description: "Faculty user" },
    { group_id: uuidv4(), name: "student", description: "Student user" },
  ];
    await knex("tb_group").insert(groups);

  const perms = [
    { permission_id: uuidv4(), name: "admin:users:provision", description: "Create new users" },
    { permission_id: uuidv4(), name: "admin:users:assign_role" , description: "Assign Roles to users"},
    { permission_id: uuidv4(), name: "admin:faculty:view" , description: "View faculty information"},
    { permission_id: uuidv4(), name: "admin:students:view" , description: "View student information"},
    { permission_id: uuidv4(), name: "admin:students:detail" , description: "View student details"},
    { permission_id: uuidv4(), name: "admin:users:remove" , description: "Remove users from system"},
    { permission_id: uuidv4(), name: "admin:faculty:bookings:view" , description: "View Faculty Bookings"},
    { permission_id: uuidv4(), name: "admin:dashboard:view", description: "View admin dashboard"},
    { permission_id: uuidv4(), name: "admin:feedback:view", description: "View admin feedback"},
    { permission_id: uuidv4(), name: "admin:feedback:manage", description: "Manage admin feedback visibility"},
    { permission_id: uuidv4(), name: "admin:bookings:view", description: "View admin bookings"},
    { permission_id: uuidv4(), name: "admin:bookings:manage", description: "Manage admin bookings"},


    { permission_id: uuidv4(), name: "faculty:app:access", description: "Access faculty application" },
    { permission_id: uuidv4(), name: "faculty:availability:manage", description: "Manage faculty Schedule" },
    { permission_id: uuidv4(), name: "faculty:appointments:view", description: "View faculty appointments" },
    { permission_id: uuidv4(), name: "faculty:appointments:manage", description: "Accept or reject faculty appointments" },
    { permission_id: uuidv4(), name: "faculty:feedback:view", description: "View faculty feedback records" },
    { permission_id: uuidv4(), name: "faculty:feedback:manage", description: "Leave faculty feedback for appointments" },
    
    
      { permission_id: uuidv4(), name: "student:app:access", description: "Access student application" },
      { permission_id: uuidv4(), name: "student:appointments:book", description: "Book student appointments" },
      { permission_id: uuidv4(), name: "student:feedback:view", description: "View student feedback records" },
      { permission_id: uuidv4(), name: "student:feedback:manage", description: "Leave student feedback for appointments" },
    ];
       await knex("tb_permission").insert(perms);
  
    // Assigning permission to respective group 
    const G = Object.fromEntries(groups.map(g => [g.name, g.group_id]));
    const P = Object.fromEntries(perms.map(p => [p.name, p.permission_id]));

    const groupPerms: Array<{ group_id: string; permission_id: string }> = [];
    
    //system Admin
   for (const p of perms) groupPerms.push({ group_id: G.system_admin, permission_id: p.permission_id });

   //faculty admin
   ["admin:bookings:view","admin:bookings:manage","admin:feedback:view","admin:feedback:manage","admin:students:view","admin:students:detail","admin:dashboard:view","admin:users:provision","admin:users:assign_role","admin:users:remove","admin:faculty:view","admin:faculty:bookings:view", "faculty:app:access", "faculty:availability:manage", "faculty:appointments:view", "faculty:appointments:manage", "faculty:feedback:view", "faculty:feedback:manage"]
    .forEach(name => groupPerms.push({ group_id: G.faculty_admin, permission_id: P[name] }));

    //faculty
     ["faculty:app:access", "faculty:availability:manage", "faculty:appointments:view", "faculty:appointments:manage", "faculty:feedback:view", "faculty:feedback:manage"]
    .forEach(name => groupPerms.push({ group_id: G.faculty, permission_id: P[name] }));

    //student
    ["student:app:access", "student:appointments:book", "student:feedback:view", "student:feedback:manage"]
      .forEach(name => groupPerms.push({ group_id: G.student, permission_id: P[name] }));

    await knex("tb_group_permission").insert(groupPerms);

}
