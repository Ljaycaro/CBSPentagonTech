export interface LoginDTO {
    identifier: string;
    password: string;
}
export interface ForgotPasswordDTO {
    identifier: string;
}
export interface ResetPasswordDTO {
    token: string;
    new_password: string;
}
export interface RegisterStudentDTO {
    school_id: string;
    first_name: string;
    last_name: string;
    email: string;
    course_id: string;
    year_level: number;
    profile_photo_url?: string;
}
export interface RegisterFacultyDTO {
    school_id: string;
    first_name: string;
    last_name: string;
    email: string;
    department_id: string;
    profile_photo_url?: string;
}
//# sourceMappingURL=auth.type.d.ts.map