type FeedbackDirection = "all" | "sent" | "received";
export declare function createAppointmentFeedback(actor_user_id: string, appointment_id: string, body: {
    feedback_text?: string;
    confirm?: boolean;
}): Promise<{
    success: boolean;
    feedback_id: string;
    appointment_id: string;
    receiver_id: any;
    feedback_text: string;
    date_given: string;
}>;
export declare function listFacultyFeedbacks(actor_user_id: string, q: any, forcedDirection?: FeedbackDirection): Promise<{
    direction: FeedbackDirection;
    page: number;
    limit: number;
    total: number;
    data: {
        feedback_id: any;
        appointment_id: any;
        feedback_text: any;
        date_given: any;
        created_at: any;
        direction: string;
        appointment: {
            appointment_id: any;
            status: any;
            date: any;
            time_start: any;
            time_end: any;
            time_label: string;
            priority: any;
            topic: any;
        };
        faculty: {
            faculty_id: any;
            user_id: any;
            full_name: string;
        };
        student: {
            student_id: any;
            user_id: any;
            school_id: any;
            full_name: string;
            profile_photo_url: any;
            course_id: any;
            course_name: any;
            course_abbreviation: any;
            year_level: any;
            program_label: string;
        };
        department: {
            department_id: any;
            name: any;
            abbreviation: any;
        };
        sender_name: string;
        receiver_name: string;
    }[];
}>;
export declare function getFacultyFeedbackDetail(actor_user_id: string, feedback_id: string): Promise<{
    feedback_id: any;
    appointment_id: any;
    feedback_text: any;
    date_given: any;
    created_at: any;
    direction: string;
    appointment: {
        appointment_id: any;
        status: any;
        date: any;
        time_start: any;
        time_end: any;
        time_label: string;
        priority: any;
        topic: any;
    };
    faculty: {
        faculty_id: any;
        user_id: any;
        full_name: string;
    };
    student: {
        student_id: any;
        user_id: any;
        school_id: any;
        full_name: string;
        profile_photo_url: any;
        course_id: any;
        course_name: any;
        course_abbreviation: any;
        year_level: any;
        program_label: string;
    };
    department: {
        department_id: any;
        name: any;
        abbreviation: any;
    };
    sender_name: string;
    receiver_name: string;
}>;
export {};
//# sourceMappingURL=faculty.feedback.service.d.ts.map