export declare function getFacultyProfile(actor_user_id: string): Promise<{
    faculty: {
        faculty_id: any;
        user_id: any;
        school_id: any;
        username: any;
        first_name: any;
        last_name: any;
        full_name: string;
        email: any;
        profile_photo_url: any;
        department: {
            department_id: any;
            name: any;
            abbreviation: any;
        };
    };
    attributes: Record<string, string>;
    counters: {
        pending_appointments: number;
        upcoming_appointments: number;
        appointment_history: number;
        feedbacks_sent: number;
        feedbacks_received: number;
        available_schedule_blocks: number;
    };
}>;
//# sourceMappingURL=faculty.profile.service.d.ts.map