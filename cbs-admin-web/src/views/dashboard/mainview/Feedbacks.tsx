import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { RoundedTabs } from "../../../components/tabs/RoundedTabs";
import { FeedbackCard } from "../../../components/cards/FeedbackCard";
import profilePic from './../../../assets/person.png'
import { useFetchFeedbacks } from "../../../hooks/api/useFetchFeedbacks";
import { useMemo, useEffect, useState, useRef } from 'react';
import { formatDate } from "../../../util/timeUtils";

export const Feedbacks = () => {
    // 1. Destructure only what we need from the refactored hook
    const { fetchDate, feedbacks, setFeedbacks, loading } = useFetchFeedbacks();
    const [currentTab, setCurrentTab] = useState<string>('today');

    const tabs = [
        { key: 'today', label: 'Today' },
        { key: 'this_week', label: 'This Week' },
        { key: 'this_month', label: 'This Month' },
    ];

    // 2. Initial Fetch / Tab Change Logic
    useEffect(() => {
        let isCancelled = false;

        const loadRange = async () => {
            setFeedbacks([]); // Clear data for the new tab
            
            const startOfToday = new Date("2026-04-01T00:00:00"); // Use a fixed date for consistent testing

            startOfToday.setHours(0, 0, 0, 0);

            console.info(formatDate(startOfToday));

            let daysToFetch = 1;

            if (currentTab === 'this_week')  daysToFetch = 7;


            else if (currentTab === 'this_month') daysToFetch = 32; 


            // Loop and fetch each day in the range
            for (let i = 0; i < daysToFetch; i++) {
                if (isCancelled) break;

                const queryDate = new Date(startOfToday);
                queryDate.setDate(startOfToday.getDate() + i);
                
                await fetchDate(queryDate);
            }
        };

        loadRange();
        return () => { isCancelled = true; };
    }, [currentTab]);

    // 3. Simple Sort (Filtering is handled by the fetch logic now)
    const sortedFeedbacks = useMemo(() => {
        return [...feedbacks].sort((a, b) => 
            (new Date(b.date_given) > new Date(a.date_given)) ? -1 : 1
        );
    }, [feedbacks]);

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
            {sortedFeedbacks.length > 0 ? (
                sortedFeedbacks.map((item) => (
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
                        appointmentDate={formatDate(new Date(item.appointment_date))}
                        feedbackCreatedDate={item.date_given}
                    />
                ))
            ) : (
                !loading && (
                    <div className="text-center py-5 text-muted" style={{ gridColumn: 'span 3' }}>
                        No feedbacks found for {tabs.find(t => t.key === currentTab)?.label}.
                    </div>
                )
            )}

        </GridContainer>
    );
};