import { useEffect, useMemo } from "react";
import { useFetchBookings } from "../../hooks/api/useFetchBookings";
import { useCalendarContext } from "../../context/CalendarContext";
import { Badge, StatusBadge } from "./Badge";

export const MinifiedBookings = () => {
    const { bookings, fetchDate, loading, setBookings: hookSetBookings } = useFetchBookings();
    const { selectedDate, range, setBookings: contextSetBookings } = useCalendarContext(); 

    // 1. Unified Data Fetching Logic
    useEffect(() => {
        let isCancelled = false;

        const loadRange = async () => {

            // Step A: Wipe old data immediately on range/date change
            hookSetBookings([]); 

            const startDate = new Date(selectedDate);
            startDate.setHours(24   , 0, 0, 0);

            let daysToFetch = 1;
            if (range === 'week') daysToFetch = 7;
            if (range === 'month') {
                const endOfMonth = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
                daysToFetch = (endOfMonth.getDate() - startDate.getDate()) + 1;
            }

            // Step B: Loop through days
            for (let i = 0; i < daysToFetch; i++) {
                if (isCancelled) break; // Prevent state updates if component unmounted
                
                const currentQueryDate = new Date(startDate);
                currentQueryDate.setDate(startDate.getDate() + i);
                
                await fetchDate(currentQueryDate);
            }
        };

        loadRange();

        return () => { isCancelled = true; };
    }, [selectedDate, range]); 

    // 2. Sync to Context - Only triggers when 'bookings' array changes
    useEffect(() => {
        contextSetBookings(bookings);
    }, [bookings, contextSetBookings]);

    // 3. UI Filtering and Sorting
    const filteredData = useMemo(() => {
        return [...bookings].sort((a, b) => 
            new Date(a.date).getTime() - new Date(b.date).getTime()
        );
    }, [bookings]);

    return (
        <div className="d-flex flex-column w-100 h-100" style={{ overflowY: 'auto' }}>
            <div className="d-flex flex-column w-100">
                {filteredData.map((booking, idx) => (
                    <div 
                        key={booking.appointment_id} 
                        className="d-flex w-100 justify-content-between align-items-center mb-2 flex-column px-3 py-2" 
                        style={(idx !== filteredData.length - 1) ? feedBorder : {}}
                    >
                        <div className="d-flex flex-row my-2 w-100">
                            <div className="w-25 d-flex justify-content-center align-items-center">
                                <img 
                                    className="rounded-circle me-2" 
                                    src={booking.student_photo || "https://i.pravatar.cc/300"} 
                                    alt="Avatar" 
                                    style={{ width: '50px', height: '50px', objectFit: 'cover' }} 
                                />
                            </div>
                            <div className="d-flex flex-column w-75">
                                <div className="d-flex justify-content-between">
                                    <h6 className="m-0 text-truncate"><b>{booking.student_name}</b></h6>
                                    <small className="text-muted" style={{ fontSize: '10px' }}>
                                        {new Date(booking.date).toLocaleDateString()}
                                    </small>
                                </div>
                                <p className="m-0 text-secondary" style={{ fontSize: '12px' }}>
                                    <b>To:</b> <u>{booking.faculty_name}</u>
                                </p>
                                <div className="w-100 mt-2 d-flex gap-1">
                                    <StatusBadge level={booking.status?.toLowerCase()} text={booking.status} />
                                    <Badge level={booking.priority?.toLowerCase()} text={booking.priority} />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="text-center p-3">
                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                    </div>
                )}

                {!loading && filteredData.length === 0 && (
                    <div className="text-center p-5 text-muted">
                        No bookings found for this {range}.
                    </div>
                )}
            </div>
        </div>
    );
};

const feedBorder: React.CSSProperties = {
    borderBottom: '0.5px solid lightgray',
};