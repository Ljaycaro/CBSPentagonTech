export declare function getDashboard(actor_user_id: string, month?: string): Promise<{
    month: string;
    kpis: {
        total_students: number;
        total_bookings: number;
        total_faculties: number;
        total_admins: number;
    };
    chart: {
        labels: string[];
        values: number[];
    };
    recent_bookings: any[];
}>;
//# sourceMappingURL=admin.dashboard.service.d.ts.map