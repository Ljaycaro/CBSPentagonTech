import type { BookingTransactionDTO } from "./bookingTransactionDto"

export interface FacultyDTO{
    created_at : string
    department_abbrev : string
    department_name : string
    email : string
    first_name : string
    last_name : string
    name : string
    profile_photo_url : string
    school_id : string
    faculty_id : string
    user_id : string
    onClick : Function
}

export interface FacultyListDTO{
    data : FacultyDTO[]
    limit : number
    page : number
    total : number
}

export interface FacultyAttributes {
  age: string; // Stored as string in the data
  contact_number: string;
  gender: string;
  subject_expertise: string;
}

export interface FacultyStats {
  total_students_catered: number;
}

export interface FacultyInformationDTO {
  faculty: FacultyDTO;
  attributes: FacultyAttributes;
  stats: FacultyStats;
  bookings: BookingTransactionDTO[];
}