import { useState, useCallback } from "react";
import type { BookingTransactionDTO, BookingTransactionListDTO } from "../../dto/bookingTransactionDto";
import { useAjax } from "../useAjax";

export const useFetchBookings = () => {
    const [bookings, setBookings] = useState<BookingTransactionDTO[]>([]);
    const [lastPage, setLastPage] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const [isBackgroundLoading, setIsBackgroundLoading] = useState(false); 
    const [hasMore, setHasMore] = useState(true);
    const ajax = useAjax();
    
    const PAGE_SIZE = 15;

    const fetch = useCallback(async (targetPage: number, fetchAll: boolean = false) => {
        // Prevent overlapping fetches
        if (loading || isBackgroundLoading) return;
        
        // Validation for standard pagination
        if (!fetchAll && (!hasMore || (targetPage <= lastPage && targetPage !== 1))) return;

        // Set appropriate loading state
        if (fetchAll) setIsBackgroundLoading(true);
        else setLoading(true);

        try {
            if (fetchAll) {
                let currentPage = 1;
                let continueFetching = true;

                while (continueFetching) {
                    const response = await ajax.get(`admin/bookings?page=${currentPage}&limit=${PAGE_SIZE}`) as BookingTransactionListDTO;
                    const data = response.data || [];
                    
                    if (data.length === 0) {
                        continueFetching = false;
                    } else {
                        const formatted = data.map(item => ({
                            ...item,
                            date_time_locale: new Date(item.date).toLocaleString()
                        }));

                        // Background Update: Append incrementally while enforcing unique IDs
                        setBookings(prev => {
                            const uniqueMap = new Map();
                            prev.forEach(item => uniqueMap.set(item.appointment_id, item));
                            formatted.forEach(item => uniqueMap.set(item.appointment_id, item));
                            return Array.from(uniqueMap.values());
                        });
                        
                        if (data.length < PAGE_SIZE) {
                            continueFetching = false;
                        } else {
                            currentPage++;
                        }
                    }
                }
                setHasMore(false);
                setLastPage(currentPage);
            } else {
                // Standard single-page fetch logic
                const response = await ajax.get(`admin/bookings?page=${targetPage}&limit=${PAGE_SIZE}`) as BookingTransactionListDTO;
                const newItems = response.data || [];

                if (newItems.length === 0) {
                    setHasMore(false);
                } else {
                    const formattedItems = newItems.map(item => ({
                        ...item,
                        date_time_locale: new Date(item.date).toLocaleString()
                    }));

                    setBookings(prev => {
                        const uniqueMap = new Map();
                        prev.forEach(item => uniqueMap.set(item.appointment_id, item));
                        formattedItems.forEach(item => uniqueMap.set(item.appointment_id, item));
                        return Array.from(uniqueMap.values());
                    });

                    setLastPage(targetPage);
                    if (newItems.length < PAGE_SIZE) setHasMore(false);
                }
            }
        } catch (err) {
            console.error("Failed to fetch bookings:", err);
        } finally {
            setLoading(false);
            setIsBackgroundLoading(false);
        }
    }, [loading, isBackgroundLoading, hasMore, lastPage, ajax]); // Removed bookings.length to avoid unnecessary recreations

    const headers = [
        { key: 'date_time_locale', label: 'Date & Time' },
        { key: 'student_name', label: 'Student Name' },
        { key: 'faculty_name', label: 'Faculty Name' },
        { key: 'priority', label: 'Priority Level' },
        { key: 'status', label: 'Status' },
        { key: 'topic', label: 'Topic' }
    ];

    return { 
        fetch, 
        fetchAll: () => fetch(1, true),
        bookings, 
        headers, 
        loading, 
        isBackgroundLoading, 
        lastPage, 
        hasMore 
    };
};