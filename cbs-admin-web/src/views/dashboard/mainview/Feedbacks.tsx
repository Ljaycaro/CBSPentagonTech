import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { RoundedTabs } from "../../../components/tabs/RoundedTabs";
import { FeedbackCard } from "../../../components/cards/FeedbackCard";
import profilePic from './../../../assets/person.png'
import { useFetchFeedbacks } from "../../../hooks/api/useFetchFeedbacks";
import { useMemo, useEffect, useState } from 'react';

export const Feedbacks = () => {
    const { fetch, feedbacks } = useFetchFeedbacks();
    const [currentTab, setCurrentTab] = useState<string>('today');

    const tabs = [
        { key: 'today', label: 'Today' },
        { key: 'this_week', label: 'This Week' },
        { key: 'this_month', label: 'This Month' },
    ];

    // 1. Initial Fetch
    useEffect(() => {
        fetch(1); // Start with page 1
    }, []);

    // 2. Filter data based on the selected tab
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

            {/* 3. Render real data */}
            {filteredFeedbacks.length > 0 ? (
                filteredFeedbacks.map((item) => (
                    <FeedbackCard
                        key={item.feedback_id}
                        profilePicUrl={item.student_photo || profilePic} // Fallback to your default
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
                <div className="col-span-3 text-center py-5 text-muted">
                    No feedbacks found for {tabs.find(t => t.key === currentTab)?.label}.
                </div>
            )}
        </GridContainer>
    );
};