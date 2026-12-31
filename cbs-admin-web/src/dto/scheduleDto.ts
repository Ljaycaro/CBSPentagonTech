export type ScheduleMode = "requested" | "earliest";

interface ScheduleRequestDTO {
    appointment_id: string;
    student_name: string;
    faculty_name: string;
    topic: string;
    priority: "high" | "medium" | "low";
    requested_date: string; // YYYY-MM-DD
    requested_time: string; // HH:mm:ss
}

export interface ScheduleProposalDTO extends ScheduleRequestDTO {
    date: string;
    time_start: string;
    time_end: string;
    explanation: string;
}

export interface SchedulePreviewDTO {
    start_date: string;
    end_date: string;
    mode: ScheduleMode;
    search_complete: boolean;
    proposals: ScheduleProposalDTO[];
    unscheduled: (ScheduleRequestDTO & { reason: string })[];
}
