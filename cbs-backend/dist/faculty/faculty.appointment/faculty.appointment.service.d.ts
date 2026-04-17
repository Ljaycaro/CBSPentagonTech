export declare function listPendingAppointments(actor_user_id: string, q: any): Promise<{
    page: number;
    limit: number;
    total: number;
    data: {
        appointment_id: any;
        status: any;
        priority: any;
        priority_label: string;
        topic: any;
        reason: any;
        date: any;
        time_start: any;
        time_end: any;
        student_name: string;
        student_photo: any;
        student_school_id: any;
        student_id: any;
        course_id: any;
        course_name: any;
        course_abbreviation: any;
        year_level: any;
        student_program_label: string;
        time_label: string;
    }[];
}>;
export declare function listUpcomingAppointments(actor_user_id: string, q: any): Promise<{
    page: number;
    limit: number;
    total: number;
    data: {
        appointment_id: any;
        status: any;
        priority: any;
        priority_label: string;
        topic: any;
        reason: any;
        date: any;
        time_start: any;
        time_end: any;
        student_name: string;
        student_photo: any;
        student_school_id: any;
        student_id: any;
        course_id: any;
        course_name: any;
        course_abbreviation: any;
        year_level: any;
        student_program_label: string;
        time_label: string;
    }[];
}>;
export declare function listAppointmentHistory(actor_user_id: string, q: any): Promise<{
    page: number;
    limit: number;
    total: number;
    data: {
        detail_url: string;
        has_feedback: boolean;
        feedback_id: string | null;
        feedback_detail_url: string | null;
        can_leave_feedback: boolean;
        appointment_id: any;
        status: any;
        priority: any;
        priority_label: string;
        topic: any;
        reason: any;
        date: any;
        time_start: any;
        time_end: any;
        student_name: string;
        student_photo: any;
        student_school_id: any;
        student_id: any;
        course_id: any;
        course_name: any;
        course_abbreviation: any;
        year_level: any;
        student_program_label: string;
        time_label: string;
    }[];
}>;
export declare function getCalendarAppointments(actor_user_id: string, q: any): Promise<{
    month: string;
    selected_date: string;
    dates: {
        date: string;
        total_appointments: number;
        pending_count: number;
        accepted_count: number;
        completed_count: number;
        other_count: number;
    }[];
    selected_date_appointments: {
        notes: any;
        created_at: any;
        updated_at: any;
        detail_url: string;
        appointment_id: any;
        status: any;
        priority: any;
        priority_label: string;
        topic: any;
        reason: any;
        date: any;
        time_start: any;
        time_end: any;
        student_name: string;
        student_photo: any;
        student_school_id: any;
        student_id: any;
        course_id: any;
        course_name: any;
        course_abbreviation: any;
        year_level: any;
        student_program_label: string;
        time_label: string;
    }[];
}>;
export declare function getAppointmentDetail(actor_user_id: string, appointment_id: string): Promise<{
    appointment_id: any;
    faculty_id: any;
    student_id: any;
    status: any;
    priority: any;
    topic: any;
    reason: any;
    notes: any;
    date: any;
    time_start: any;
    time_end: any;
    time_label: string;
    can_review: boolean;
    can_set_priority: boolean;
    student: {
        student_id: any;
        school_id: any;
        first_name: any;
        last_name: any;
        full_name: string;
        profile_photo_url: any;
        course_id: any;
        course_name: any;
        course_abbreviation: any;
        year_level: any;
        program_label: string;
    };
}>;
export declare function reviewAppointment(actor_user_id: string, appointment_id: string, body: {
    action?: string;
    status?: string;
    notes?: string | null;
}): Promise<{
    success: boolean;
    appointment_id: string;
    status: string;
}>;
export declare function updateAppointmentPriority(actor_user_id: string, appointment_id: string, body: {
    priority?: string;
}): Promise<{
    success: boolean;
    appointment_id: string;
    priority: string;
}>;
//# sourceMappingURL=faculty.appointment.service.d.ts.map