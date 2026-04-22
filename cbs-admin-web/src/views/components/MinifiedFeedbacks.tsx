import { useEffect, useMemo } from "react";
import profilePicDefault from '../../assets/person.png';
import { useFetchFeedbacks } from "../../hooks/api/useFetchFeedbacks";
import { useCalendarContext } from "../../context/CalendarContext";

export const MinifiedFeedbacks = () => {
    const { feedbacks, fetchDate, loading, setFeedbacks } = useFetchFeedbacks();
    const { selectedDate, range } = useCalendarContext();

    // 1. Unified Fetching Logic
    useEffect(() => {
        let isCancelled = false;

        const loadRange = async () => {
            // Wipe data immediately so we don't show feedbacks from the previous range
            setFeedbacks([]); 

            const startDate = new Date(selectedDate);
            startDate.setHours(0, 0, 0, 0); // Normalize to start of day


            let daysToFetch = 1;
            if (range === 'week') daysToFetch = 7;
            if (range === 'month') {
                const endOfMonth = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
                daysToFetch = (endOfMonth.getDate() - startDate.getDate()) + 1;
            }

            // Loop through the range day-by-day
            for (let i = 0; i < daysToFetch; i++) {
                if (isCancelled) break;

                const currentQueryDate = new Date(startDate);
                currentQueryDate.setDate(startDate.getDate() + i);
                
                await fetchDate(currentQueryDate);
            }
        };

        loadRange();

        return () => { isCancelled = true; };
    }, [selectedDate, range]);

    // 2. Sort and Format
    const filteredData = useMemo(() => {
        return [...feedbacks].sort((a, b) => 
            new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime()
        );
    }, [feedbacks]);

    return (
        <div className="d-flex flex-column w-100 h-100" style={{ overflowY: 'auto' }}>
            <div className="d-flex flex-column w-100">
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
                                    <h6 className="m-0 text-truncate">
                                        <b>{feedback.student_first_name} {feedback.student_last_name}</b>
                                    </h6>
                                    <small className="text-muted" style={{fontSize: '10px'}}>
                                        {new Date(feedback.appointment_date).toLocaleDateString()}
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

                {loading && (
                    <div className="text-center p-3">
                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                    </div>
                )}

                {!loading && filteredData.length === 0 && (
                    <div className="text-center p-4 text-muted">
                        No feedback available for this {range}.
                    </div>
                )}
            </div>
        </div>
    );
};

const feedBorder: React.CSSProperties = {
    borderBottom: '0.5px solid lightgray',
};