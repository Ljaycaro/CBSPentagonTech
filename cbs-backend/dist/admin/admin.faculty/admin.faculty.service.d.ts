export declare function listFaculty(actor_user_id: string, opts: {
    search: string;
    page: number;
    limit: number;
    total: number;
}): Promise<{
    page: number;
    limit: number;
    data: any[];
    total: string | number;
}>;
export declare function getFacultyOverview(actor_user_id: string, faculty_id: string, month?: string): Promise<{
    faculty: any;
    attributes: Record<string, string>;
    stats: {
        total_students_catered: number;
    };
    bookings: any[];
}>;
export declare function removeFaculty(actor_user_id: string, faculty_id: string): Promise<{
    success: boolean;
    faculty_id: string;
    action: string;
}>;
//# sourceMappingURL=admin.faculty.service.d.ts.map