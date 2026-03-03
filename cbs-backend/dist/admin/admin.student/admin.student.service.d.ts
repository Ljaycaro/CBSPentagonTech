export declare function listStudents(actor: any, q: any): Promise<{
    page: number;
    limit: number;
    total: number;
    data: any[];
}>;
export declare function studentOverview(actor: any, student_id: string, month?: string): Promise<{
    student: any;
    attributes: Record<string, string>;
    bookings: any[];
}>;
//# sourceMappingURL=admin.student.service.d.ts.map