import { useState } from "react";
import type { BookingTransactionListDTO } from "../../dto/bookingTransactionDto";
import type { AppointmentFeedback, AppointmentFeedbackListDTO } from "../../dto/feedbackDto";
import { useAjax } from "../useAjax";

export const useFetchFeedbacks = () => {
    const [feedbacks, setFeedbacks] = useState<AppointmentFeedback[]>([]);
    const [lastPage, setLastPage] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const ajax = useAjax();

    const fetch = async (targetPage: number) => {
        // Validation: Don't fetch if loading, if no more data, 
        // OR if we are trying to fetch a page we already have.
        if (loading || !hasMore || (targetPage <= lastPage && targetPage !== 1)) return;
        
        // Prevent duplicate Page 1 fetches if we already have data
        if (targetPage === 1 && feedbacks.length > 0) return;

        setLoading(true);
        try {
            const response = await ajax.get(`admin/feedbacks?page=${targetPage}&limit=15`) as AppointmentFeedbackListDTO;
            
            const newItems = response.data;

            if (newItems.length === 0) {
                setHasMore(false);
            } else {
                // Use a Map or a filter to ensure no duplicate IDs 
                // This is a safety net for "double triggers"
                setFeedbacks(prev => {
                    const existingIds = new Set(prev.map(f => f.feedback_id));
                    const uniqueNewItems = newItems.filter(item => !existingIds.has(item.feedback_id));
                    return [...prev, ...uniqueNewItems];
                });

                setLastPage(targetPage);
                if (newItems.length < 15) setHasMore(false);
            }
        } catch (err) {
            console.error("Failed to fetch feedbacks:", err);
        } finally {
            setLoading(false);
        }
    };

    return { fetch, feedbacks, loading, lastPage, hasMore };
};