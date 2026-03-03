export declare function listBookings(actor: any, q: any): Promise<{
    page: number;
    limit: number;
    total: number;
    data: {
        appointment_id: any;
        student: {
            name: string;
            photo: any;
            student_id: any;
        };
        faculty: {
            name: string;
            photo: any;
            faculty_id: any;
        };
        date: any;
        time_start: any;
        time_end: any;
        date_time_label: string;
        priority: any;
        priority_level: string;
        status: any;
        topic: any;
        department: {
            department_id: any;
            name: any;
            abbreviation: any;
        };
    }[];
}>;
export declare function updateBookingStatus(actor: any, appointment_id: string, body: {
    status: string;
    notes?: string | null;
}): Promise<{
    success: boolean;
    appointment_id: string;
    status: string;
}>;
//# sourceMappingURL=admin.booking.service.d.ts.map