import { useState } from "react";
import type { BookingTransactionDTO, BookingTransactionListDTO } from "../../dto/bookingTransactionDto";
import { useAjax } from "../useAjax";

export const useFetchBookings = () => {
    const [bookings, setBookings] = useState<BookingTransactionDTO[]>([]);
    const [lastPage, setLastPage] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const ajax = useAjax();
    
    const PAGE_SIZE = 15;

    const fetch = async (targetPage: number, fetchAll: boolean = false) => {
        if (loading) return;
        if (!fetchAll && (!hasMore || (targetPage <= lastPage && targetPage !== 1))) return;
        if (!fetchAll && targetPage === 1 && bookings.length > 0) return;

        setLoading(true);
        try {
            if (fetchAll) {
                // Use a Map to accumulate unique items by ID during the loop
                const uniqueMap = new Map<string, BookingTransactionDTO>();
                let currentPage = 1;
                let continueFetching = true;

                while (continueFetching) {
                    const response = await ajax.get(`admin/bookings?page=${currentPage}&limit=${PAGE_SIZE}`) as BookingTransactionListDTO;
                    const data = response.data || [];
                    
                    if (data.length === 0) {
                        continueFetching = false;
                    } else {
                        data.forEach(item => {
                            uniqueMap.set(item.appointment_id, {
                                ...item,
                                date_time_locale: new Date(item.date).toLocaleString()
                            });
                        });
                        
                        if (data.length < PAGE_SIZE) {
                            continueFetching = false;
                        } else {
                            currentPage++;
                        }
                    }
                }

                setBookings(Array.from(uniqueMap.values()));
                setHasMore(false);
                setLastPage(currentPage);
            } else {
                const response = await ajax.get(`admin/bookings?page=${targetPage}&limit=${PAGE_SIZE}`) as BookingTransactionListDTO;
                const newItems = response.data;

                if (!newItems || newItems.length === 0) {
                    setHasMore(false);
                } else {
                    const formattedItems = newItems.map(item => ({
                        ...item,
                        date_time_locale: new Date(item.date).toLocaleString()
                    }));

                    setBookings(prev => {
                        // Use a Map to combine previous items and new items, enforcing ID uniqueness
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
        }
    };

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
        lastPage, 
        hasMore 
    };
};