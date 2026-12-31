import { useCallback, useState } from "react";
import type { BookingTransactionListDTO } from "../../dto/bookingTransactionDto";
import type { AppointmentFeedback, AppointmentFeedbackListDTO } from "../../dto/feedbackDto";
import { useAjax } from "../useAjax";
import { formatDate } from "../../util/timeUtils";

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

    // Stable fetchDate: Only depends on ajax
    const fetchDate = useCallback(async (date: Date) => {
        setLoading(true);
        try {
            
            const response = await ajax.get(`admin/feedbacks?date=${formatDate(date)}`) as AppointmentFeedbackListDTO;
            const data = response.data || [];

            setFeedbacks(prev => {
                const combined = [...prev, ...data];
                // Ensure uniqueness by feedback_id
                const uniqueMap = new Map();
                combined.forEach(item => uniqueMap.set(item.feedback_id, item));
                return Array.from(uniqueMap.values());
            });
        } catch (err) {
            console.error("Failed to fetch feedbacks for date:", err);
        } finally {
            setLoading(false);
        }
    }, [ajax]);

     

    // One page of feedback given between two dates (inclusive), newest first
    const fetchRange = useCallback(async (start: Date, end: Date, page: number) => {
        const response = await ajax.get("admin/feedbacks", {
            start_date: formatDate(start),
            end_date: formatDate(end),
            page
        });
        if (response.error) throw new Error(response.error);
        return response as AppointmentFeedbackListDTO;
    }, [ajax]);

    return { fetch, fetchRange, feedbacks, setFeedbacks, fetchDate, loading, lastPage, hasMore };
};