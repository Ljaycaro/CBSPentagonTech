import { useEffect, useMemo, useRef } from "react";
import profilePicDefault from '../../assets/person.png';
import { useFetchFeedbacks } from "../../hooks/api/useFetchFeedbacks";
import { useCalendarContext } from "../../context/CalendarContext";

export const MinifiedFeedbacks = () => {
    // Extract lastPage and hasMore for infinite scroll logic
    const { feedbacks, fetch, loading, lastPage, hasMore } = useFetchFeedbacks();
    const { selectedDate, range } = useCalendarContext();
    
    // Reference for the element at the bottom of the list
    const loaderRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch(1);
    }, []);

    // Infinite Scroll Observer
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            const target = entries[0];
            // Fetch next page if sentinel is visible, not currently loading, 
            // there's more data, and page 1 is already loaded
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

    const filteredData = useMemo(() => {
    if (!feedbacks) return [];

    return feedbacks.filter(item => {
            const itemDate = new Date(item.date_given);
            
            // Clone selectedDate and strip time for accurate comparisons
            const startDate = new Date(selectedDate);
            startDate.setHours(0, 0, 0, 0);

            // 1. Single Day: Start Date (00:00) to Start Date (23:59)
            if (range === 'day') {
                return itemDate.toDateString() === startDate.toDateString();
            }

            // 2. One Week After: From selectedDate to +7 days
            if (range === 'week') {
                const endDate = new Date(startDate);
                endDate.setDate(startDate.getDate() + 7);
                endDate.setHours(23, 59, 59, 999);

                return itemDate >= startDate && itemDate <= endDate;
            }

            // 3. One Month After: From selectedDate to same day next month
            if (range === 'month') {
                const endDate = new Date(startDate);
                endDate.setMonth(startDate.getMonth() + 1);
                endDate.setHours(23, 59, 59, 999);

                return itemDate >= startDate && itemDate <= endDate;
            }

            return true;
        }).sort((a, b) => new Date(a.date_given).getTime() - new Date(b.date_given).getTime());
    }, [feedbacks, selectedDate, range]);

    return (
        <div className="d-flex flex-column w-100 h-100" style={{ overflowY: 'auto' }}>
            {filteredData.map((feedback, idx) => (
                <div 
                    key={feedback.feedback_id} 
                    className="d-flex w-100 justify-content-between align-items-center mb-2 flex-column px-3 py-2" 
                    style={(idx !== filteredData.length - 1) ? feedBorder : {}}
                >
                    <div className="d-flex flex-row my-2 w-100">
                        <div className="w-25 d-flex justify-content-center align-items-center">
                            <img 
                                className="rounded-circle me-2" 
                                src={feedback.student_photo || profilePicDefault} 
                                alt="User Avatar" 
                                style={{ width: '50px', height: '50px', objectFit: 'cover'}} 
                            />
                        </div>

                        <div className="d-flex flex-column w-75">
                            <div className="d-flex justify-content-between">
                                <h6 className="m-0 text-truncate"><b>{feedback.student_first_name} {feedback.student_last_name}</b></h6>
                                <small className="text-muted" style={{fontSize: '10px'}}>
                                    {new Date(feedback.date_given).toLocaleDateString()}
                                </small>
                            </div>
                            
                            <p className="m-0 text-secondary" style={{fontSize: '12px'}}>
                                <b>To:</b> <u>{feedback.faculty_last_name} ({feedback.course_abbrev})</u>
                            </p>
                            
                            <div className="mt-1">
                                <p className="text-truncate m-0 text-dark" style={{fontSize: '13px'}}>
                                    {feedback.feedback_text}
                                </p>
                            </div>                                 
                        </div>
                    </div>
                </div>
            ))}

            {/* The Sentinel Element for Lazy Loading */}
            <div ref={loaderRef} style={{ minHeight: '20px' }}>
                {loading && (
                    <div className="text-center p-3">
                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                    </div>
                )}
            </div>

            {!loading && filteredData.length === 0 && (
                <div className="text-center p-4 text-muted">
                    No feedback available for this {range}.
                </div>
            )}
        </div>
    );
}

const feedBorder : React.CSSProperties = {
    borderBottom: '0.5px solid lightgray',
}