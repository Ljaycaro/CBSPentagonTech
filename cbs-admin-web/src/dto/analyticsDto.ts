export interface AnalyticsDayDTO {
    date: string; // YYYY-MM-DD
    high: number;
    medium: number;
    low: number;
}

export interface AnalyticsBookingDTO {
    appointment_id: string;
    date: string; // YYYY-MM-DD
    time_start: string; // HH:mm:ss
    status: string;
    priority: string;
    topic: string;
    student_name: string;
    faculty_name: string;
}

export interface AnalyticsDTO {
    total_faculty: number;
    days: AnalyticsDayDTO[];
    recent_bookings: AnalyticsBookingDTO[];
}
