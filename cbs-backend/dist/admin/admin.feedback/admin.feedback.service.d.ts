import { AppointmentFeedback } from "../../dto/feedbackDto";
export declare function listFeedbacks(actor: any, q: any): Promise<{
    page: number;
    limit: number;
    total: number;
    data: AppointmentFeedback[];
}>;
export declare function setFeedbackVisibility(actor: any, feedback_id: string, is_visible: boolean): Promise<{
    success: boolean;
    feedback_id: string;
    is_visible: boolean;
}>;
//# sourceMappingURL=admin.feedback.service.d.ts.map