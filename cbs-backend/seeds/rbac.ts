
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

    { permission_id: uuidv4(), name: "facultyadmin:users:register", description: "Create new Faculty or Student users" },
    { permission_id: uuidv4(), name: "facultyadmin:users:edit", description: "Edit Faculty or Student users info" },

    { permission_id: uuidv4(), name: "faculty:app:access", description: "Access faculty application" },
    { permission_id: uuidv4(), name: "faculty:availability:manage", description: "Manage faculty Schedule" },
    { permission_id: uuidv4(), name: "faculty:appointments:view", description: "View faculty appointments" },
    
    
      { permission_id: uuidv4(), name: "student:app:access", description: "Access student application" },
      { permission_id: uuidv4(), name: "student:appointments:book", description: "Book student appointments" },
    ];
       await knex("tb_permission").insert(perms);
  
    // Assigning permission to respective group 
    const G = Object.fromEntries(groups.map(g => [g.name, g.group_id]));
    const P = Object.fromEntries(perms.map(p => [p.name, p.permission_id]));

    const groupPerms: Array<{ group_id: string; permission_id: string }> = [];
    
    //system Admin
   for (const p of perms) groupPerms.push({ group_id: G.system_admin, permission_id: p.permission_id });

   //faculty admin
   ["facultyadmin:users:register", "facultyadmin:users:edit", "faculty:app:access", "faculty:availability:manage", "faculty:appointments:view"]
    .forEach(name => groupPerms.push({ group_id: G.faculty_admin, permission_id: P[name] }));

    //faculty
     ["faculty:app:access", "faculty:availability:manage", "faculty:appointments:view"]
    .forEach(name => groupPerms.push({ group_id: G.faculty, permission_id: P[name] }));

    //student
    ["student:app:access", "student:appointments:book"]
      .forEach(name => groupPerms.push({ group_id: G.student, permission_id: P[name] }));

    await knex("tb_group_permission").insert(groupPerms);

}