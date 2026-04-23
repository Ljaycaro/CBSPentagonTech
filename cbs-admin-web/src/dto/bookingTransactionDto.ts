export interface BookingTransactionDTO{
  appointment_id: string;

  student_name: string;
  student_photo: string | null;
  student_id: string;
  student_first_name: string;
  student_last_name: string;
  


  faculty_name: string;
  faculty_photo: string | null;
  faculty_id: string;
  

  date: string; // ISO date string
  time_start: string; // HH:mm:ss
  time_end: string; // HH:mm:ss
  date_time_label: string;
  date_time_locale : string;

  priority: "low" | "medium" | "high";
  priority_level: string;

  status: "pending" | "approved" | "rejected" | "completed" | string;

  topic: string;


  department_id: string;
  department_name: string;
  department_abbrev: string;

}

export interface BookingTransactionListDTO{
  page : number
  limit : number
  total : number
  data : BookingTransactionDTO[]
}

/**
 * Represents the priority counts for a single date
 */
export interface DailyPriorityStat {
    date: string;    // YYYY-MM-DD
    high: number;
    medium: number;
    low: number;
    total: number;
}

/**
 * The response structure for the Priority Levels API
 */
export interface PriorityLevelListDTO {
    start_day: string;
    end_day: string;
    days: DailyPriorityStat[];
}