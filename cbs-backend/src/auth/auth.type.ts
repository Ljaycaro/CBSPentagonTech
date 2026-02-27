export interface LoginDTO {
  identifier: string; // username OR email
  password: string;

}
export interface RegisterStudentDTO {
  school_id: string;
  first_name: string;
  last_name: string;
  email: string;
  course_id: string;
  year_level: number;
}

export interface RegisterFacultyDTO {
  school_id: string;
  first_name: string;
  last_name: string;
  email: string;
  department_id: string;
  // Optional: allow provisioning faculty_admin via a separate route if you want later
  // is_admin?: boolean;
}