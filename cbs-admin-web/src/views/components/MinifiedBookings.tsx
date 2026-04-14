import { useEffect, useMemo, useRef } from "react";
import profilePicDefault from '../../assets/person.png'; // Assuming same default asset
import { useFetchBookings } from "../../hooks/api/useFetchBookings";
import { useCalendarContext } from "../../context/CalendarContext";
import { Badge, StatusBadge } from "./Badge";

export const MinifiedBookings = () => {
    // Mirroring the destructured hook values from Feedbacks
    const { bookings, fetch, loading, lastPage, hasMore } = useFetchBookings();
    const { selectedDate, range, setBookings } = useCalendarContext(); 
    
    const loaderRef = useRef<HTMLDivElement>(null);

    // 1. Initial Data Fetch
    useEffect(() => {
        fetch(1, true);
    }, []);

    // 2. Sync context with hook data (Optional: allows CalendarTable to see all loaded pages)
    useEffect(() => {
        setBookings( bookings );
    }, [bookings, setBookings]);

    // 3. Infinite Scroll Observer (Mirrored logic)
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            const target = entries[0];
            if (target.isIntersecting && hasMore && !loading && lastPage > 0) {
                fetch(lastPage + 1);
            }
        }, { threshold: 0.1 });

        const currentLoader = loaderRef.current;
        if (currentLoader) observer.observe(currentLoader);

        return () => {
            if (currentLoader) observer.unobserve(currentLoader);
        };
    }, [lastPage, hasMore, loading, fetch]);

    // 4. Date Filtering Logic (Forward-looking: Selected Date -> Future)
    const filteredData = useMemo(() => {
        if (!bookings) return [];

        return bookings.filter(booking => {
            const bookingDate = new Date(booking.date);
            
            // Normalize selectedDate to the very start of the day for accurate range checks
            const startDate = new Date(selectedDate);
            startDate.setHours(0, 0, 0, 0);

            // 1. Day: Matches only the selected date
            if (range === 'day') {
                return bookingDate.toDateString() === startDate.toDateString();
            }

            // 2. Week: From selectedDate until 7 days after
            if (range === 'week') {
                const endDate = new Date(startDate);
                endDate.setDate(startDate.getDate() + 7);
                endDate.setHours(23, 59, 59, 999);

                return bookingDate >= startDate && bookingDate <= endDate;
            }

            // 3. Month: From selectedDate until exactly 1 month after
            if (range === 'month') {
                const endDate = new Date(startDate);
                endDate.setMonth(startDate.getMonth() + 1);
                endDate.setHours(23, 59, 59, 999);

                return bookingDate >= startDate && bookingDate <= endDate;
            }

            return true;
        }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [bookings, selectedDate, range]);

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
                                    alt="User Avatar" 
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

                {/* Sentinel for Lazy Loading */}
                <div ref={loaderRef} style={{ minHeight: '20px' }}>
                    {loading && (
                        <div className="text-center p-3">
                            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                        </div>
                    )}
                </div>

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