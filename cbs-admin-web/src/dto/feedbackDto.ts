export interface AppointmentFeedback {
  // Feedback Details
  feedback_id: number;
  feedback_text: string;
  date_given: string | Date;
  is_visible?: boolean; // Optional because of your hasColumn check

  // Appointment Details
  appointment_id: number;
  appointment_status: string; 
  appointment_date: string | Date;
  time_start: string;
  time_end: string;
  priority: string;

  // Student Details
  student_id: number;
  student_user_id: number;
  student_first_name: string;
  student_last_name: string;
  student_photo: string | null;

  // Course & Education
  course_id: number;
  course_name: string;
  course_abbrev: string;
  year_level: number;

  // Department Details
  department_id: number;
  department_name: string;
  department_abbrev: string;

  // Faculty Details
  faculty_id: number;
  faculty_first_name: string;
  faculty_last_name: string;
}

export interface AppointmentFeedbackListDTO {
  range: "today" | "week" | "month";
  page: number;
  limit: number;
  total: number;
  data: AppointmentFeedback[];
}