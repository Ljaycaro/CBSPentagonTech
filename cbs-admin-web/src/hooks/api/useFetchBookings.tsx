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
    
    const PAGE_SIZE = 64;

    // STABILIZED: Removed loading, hasMore, lastPage from dependencies
    const fetch = useCallback(async (targetPage: number, fetchAll: boolean = false) => {
        if (fetchAll) setIsBackgroundLoading(true);
        else setLoading(true);

        try {
            if (fetchAll) {
                let currentPage = 1;
                let continueFetching = true;

                while (continueFetching) {
                    const response = await ajax.get(`admin/bookings?page=${currentPage}&limit=1500`) as BookingTransactionListDTO;
                    const data = response.data || [];
                    
                    if (data.length === 0) {
                        continueFetching = false;
                    } else {
                        const formatted = data.map(item => ({
                            ...item,
                            date_time_locale: new Date(item.date).toUTCString()
                        }));

                        setBookings(prev => {
                            const uniqueMap = new Map();
                            prev.forEach(item => uniqueMap.set(item.appointment_id, item));
                            formatted.forEach(item => uniqueMap.set(item.appointment_id, item));
                            return Array.from(uniqueMap.values());
                        });
                        
                        if (data.length < PAGE_SIZE) continueFetching = false;
                        else currentPage++;
                    }
                }
                setHasMore(false);
                setLastPage(currentPage);
            } else {
                const response = await ajax.get(`admin/bookings?page=${targetPage}&limit=${PAGE_SIZE}`) as BookingTransactionListDTO;
                const newItems = response.data || [];

                if (newItems.length === 0) {
                    setHasMore(false);
                } else {
                    const formattedItems = newItems.map(item => {
                        const d = new Date(item.date);

                        // 1. Get Time (8:00PM)
                        const time = d.toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true
                        }).replace(/\s/g, ''); 

                        // 2. Get Date parts (7 April)
                        const day = d.getDate();
                        const month = d.toLocaleDateString('en-US', { month: 'long' });
                        const year = d.getFullYear();

                        return {
                            ...item,
                            // Assign the string directly, not a function
                            date_time_locale: `${time} - ${day} ${month}, ${year}`
                        };
                    });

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
    }, [ajax]); 

    // STABILIZED: Only depends on ajax
    const fetchDate = useCallback(async (date: Date) => {
        setLoading(true);
        try {
            const dateString = date.toISOString().split('T')[0];
            const response = await ajax.get(`admin/bookings?date=${dateString}`) as BookingTransactionListDTO;
            const data = response.data || [];
            
            const formatted = data.map(item => ({
                ...item,
                date_time_locale: new Date(item.date).toUTCString()
            }));

            setBookings(prev => {
                const combined = [...prev, ...formatted];
                const uniqueMap = new Map();
                combined.forEach(item => uniqueMap.set(item.appointment_id, item));
                return Array.from(uniqueMap.values());
            });
        } catch (err) {
            console.error("FetchDate Error:", err);
        } finally {
            setLoading(false);
        }
    }, [ajax]);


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
        fetchDate,
        bookings, 
        setBookings,
        headers,
        loading, 
        isBackgroundLoading, 
        lastPage, 
        hasMore 
    };
};