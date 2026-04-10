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
        return feedbacks.filter(item => {
            const itemDate = new Date(item.date_given);
            
            if (range === 'day') {
                return itemDate.toDateString() === selectedDate.toDateString();
            }
            
            if (range === 'month') {
                return itemDate.getMonth() === selectedDate.getMonth() && 
                       itemDate.getFullYear() === selectedDate.getFullYear();
            }

            if (range === 'week') {
                const diff = Math.abs(itemDate.getTime() - selectedDate.getTime());
                return diff <= 3 * 24 * 60 * 60 * 1000;
            }
            return true;
        });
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