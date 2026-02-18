export interface LoginDTO {
  identifier: string; // username OR email
  password: string;
}

export type RoleName = "system_admin" | "faculty_admin" | "faculty" | "student";

export interface ProvisionDTO {
  role: RoleName;
  school_id: string;
  first_name: string;
  last_name: string;
  email: string;

  department_id?: string; // required for faculty/faculty_admin
  course_id?: string;     // required for student
  year_level?: number;    // required for student
}
