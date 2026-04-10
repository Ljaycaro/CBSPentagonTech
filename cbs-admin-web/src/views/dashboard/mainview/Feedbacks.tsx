import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { RoundedTabs } from "../../../components/tabs/RoundedTabs";
import { FeedbackCard } from "../../../components/cards/FeedbackCard";
import profilePic from './../../../assets/person.png'
import { useFetchFeedbacks } from "../../../hooks/api/useFetchFeedbacks";
import { useMemo, useEffect, useState, useRef } from 'react';

export const Feedbacks = () => {
    // Added loading, lastPage, and hasMore from your hook
    const { fetch, feedbacks, loading, lastPage, hasMore } = useFetchFeedbacks();
    const [currentTab, setCurrentTab] = useState<string>('today');
    
    // Reference for the infinite scroll trigger
    const loaderRef = useRef<HTMLDivElement>(null);

    const tabs = [
        { key: 'today', label: 'Today' },
        { key: 'this_week', label: 'This Week' },
        { key: 'this_month', label: 'This Month' },
    ];

    // 1. Initial Fetch
    useEffect(() => {
        fetch(1); 
    }, []);

    // 2. Infinite Scroll Observer
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            const target = entries[0];
            // Trigger fetch if the bottom is visible, we aren't loading, and there is more data
            if (target.isIntersecting && hasMore && !loading) {
                fetch(lastPage + 1);
            }
        }, { threshold: 0.1 });

        if (loaderRef.current) {
            observer.observe(loaderRef.current);
        }

        return () => {
            if (loaderRef.current) observer.unobserve(loaderRef.current);
        };
    }, [lastPage, hasMore, loading, fetch]);

    // 3. Filter data based on the selected tab
    const filteredFeedbacks = useMemo(() => {
        const now = new Date();
        return feedbacks.filter((item) => {
            const date = new Date(item.date_given);

            if (currentTab === 'today') {
                return date.toDateString() === now.toDateString();
            }

            if (currentTab === 'this_week') {
                const weekAgo = new Date();
                weekAgo.setDate(now.getDate() - 7);
                return date >= weekAgo;
            }

            if (currentTab === 'this_month') {
                return (
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear()
                );
            }

            return true;
        });
    }, [feedbacks, currentTab]);

    return (
        <GridContainer nCol={3}>
            <SummaryCard 
                expandOnHover={false} 
                height="48px" 
                hasCard={false} 
                colStartEnd={['1', '4']} 
                className="d-flex align-items-center justify-content-between"
            >
                <h3 className="m-0 text-primary">Feedbacks</h3>
                <RoundedTabs 
                    states={tabs} 
                    currentState={currentTab} 
                    setCurrentState={setCurrentTab} 
                />
            </SummaryCard>

            {/* Render real data */}
            {filteredFeedbacks.length > 0 ? (
                filteredFeedbacks.map((item) => (
                    <FeedbackCard
                        key={item.feedback_id}
                        profilePicUrl={item.student_photo || profilePic}
                        studentData={{
                            name: `${item.student_first_name} ${item.student_last_name}`,
                            course: item.course_abbrev,
                            year_level: `${item.year_level}`
                        }}
                        description={item.feedback_text}
                        status={item.appointment_status}
                        isFeedbackVisible={item.is_visible ?? true}
                    />
                ))
            ) : (
                !loading && (
                    <div className="text-center py-5 text-muted" style={{ gridColumn: 'span 3' }}>
                        No feedbacks found for {tabs.find(t => t.key === currentTab)?.label}.
                    </div>
                )
            )}

            {/* Infinite Scroll Sentinel */}
            <div 
                ref={loaderRef} 
                className="text-center py-4" 
                style={{ gridColumn: 'span 3', minHeight: '50px' }}
            >
                {loading && (
                    <div className="spinner-border spinner-border-sm text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                )}
                {!hasMore && feedbacks.length > 0 && (
                    <small className="text-muted">End of feedback list</small>
                )}
            </div>
        </GridContainer>
    );
};