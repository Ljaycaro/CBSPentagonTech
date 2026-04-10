import { useEffect, useState, useMemo, useRef } from "react";
import { useFetchBookings } from "../../hooks/api/useFetchBookings";
import { Badge } from "./Badge";
import type { BookingTransactionDTO } from "../../dto/bookingTransactionDto";
import { useCalendarContext } from "../../context/CalendarContext";

export const MinifiedBookings = () => {
    const [rawData, setRawData] = useState<BookingTransactionDTO[]>([]);
    const { fetch } = useFetchBookings();
    const { selectedDate, range } = useCalendarContext(); // Access Calendar Context
    
    // Lazy loading state (if your useFetchBookings supports pagination)
    const [loading, setLoading] = useState(false);
    const loaderRef = useRef<HTMLDivElement>(null);

    // 1. Initial Data Fetch
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const bookingTransactions = await fetch();
                setRawData(bookingTransactions.data);
            } catch (err) {
                setRawData([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // 2. Date Filtering Logic
    const filteredData = useMemo(() => {
        return rawData.filter(booking => {
            // Adjust 'date_added' to the actual date property in your DTO
            const bookingDate = new Date(booking.date_time_locale); 

            if (range === 'day') {
                return bookingDate.toDateString() === selectedDate.toDateString();
            }

            if (range === 'month') {
                return bookingDate.getMonth() === selectedDate.getMonth() &&
                       bookingDate.getFullYear() === selectedDate.getFullYear();
            }

            if (range === 'week') {
                const diff = Math.abs(bookingDate.getTime() - selectedDate.getTime());
                return diff <= 3 * 24 * 60 * 60 * 1000; // +/- 3 days
            }

            return true;
        });
    }, [rawData, selectedDate, range]);

    return (
        <div className="d-flex flex-column w-100 h-100" style={{ overflowY: 'auto' }}>
            <div className="d-flex flex-column w-100">
                {filteredData.length > 0 ? (
                    filteredData.map((booking, idx) => (
                        <div 
                            key={idx} 
                            className="d-flex w-100 justify-content-between align-items-center mb-2 flex-column px-3 py-2" 
                            style={(idx !== filteredData.length - 1) ? feedBorder : {}}
                        >
                            <div className="d-flex flex-row my-2 w-100">
                                <div className="w-25 d-flex justify-content-center align-items-center">
                                    <img 
                                        className="rounded-circle me-2" 
                                        src="https://i.pravatar.cc/300" 
                                        alt="User Avatar" 
                                        style={{ width: '50px', height: '50px', objectFit: 'cover' }} 
                                    />
                                </div>
                                <div className="d-flex flex-column w-75">
                                    <div className="d-flex justify-content-between">
                                        <h6 className="m-0 text-truncate"><b>{booking.student_name}</b></h6>
                                        <small className="text-muted" style={{ fontSize: '10px' }}>
                                            {new Date(booking.date_time_locale).toLocaleDateString()}
                                        </small>
                                    </div>
                                    <p className="m-0 text-secondary" style={{ fontSize: '12px' }}>
                                        <b>To:</b> <u>{booking.faculty_name}</u>
                                    </p>
                                    <div className="w-100 mt-2 d-flex gap-1">
                                        <Badge level="medium" text="In Progress" />
                                        <Badge level="high" text="High" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    !loading && (
                        <div className="text-center p-5 text-muted">
                            No bookings found for this {range}.
                        </div>
                    )
                )}

                {/* Sentinel for Lazy Loading */}
                <div ref={loaderRef} className="text-center p-3">
                    {loading && (
                        <div className="spinner-border spinner-border-sm text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const feedBorder: React.CSSProperties = {
    borderBottom: '0.5px solid lightgray',
};