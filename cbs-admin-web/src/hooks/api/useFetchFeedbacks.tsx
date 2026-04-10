import { useState } from "react";
import type { BookingTransactionListDTO } from "../../dto/bookingTransactionDto";
import type { AppointmentFeedback, AppointmentFeedbackListDTO } from "../../dto/feedbackDto";
import { useAjax } from "../useAjax";


export const useFetchFeedbacks = () => {
    const [feedbacks, setFeedbacks] = useState<AppointmentFeedback[]>([]);
    const [lastPage, setLastPage] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const ajax = useAjax();

    const fetch = async (targetPage: number) => {
        if (targetPage <= lastPage || loading) return;

        setLoading(true);
        try {
            // If the user jumps multiple pages (e.g. from 1 to 3), 
            // we fetch all missing pages in parallel for speed.
            const pagesToFetch = [];
            for (let p = lastPage + 1; p <= targetPage; p++) {
                pagesToFetch.push(ajax.get(`admin/feedbacks?page=${p}&limit=50`));
            }

            const results = await Promise.all(pagesToFetch) as AppointmentFeedbackListDTO[];
            
            // Extract data from all returned pages
            const newRecords = results.flatMap(res => res.data);

            setFeedbacks(prev => [...prev, ...newRecords]);
            setLastPage(targetPage);
        } catch (err) {
            console.error("Failed to fetch feedbacks:", err);
        } finally {
            setLoading(false);
        }
    };

    return { fetch, feedbacks, loading };
}