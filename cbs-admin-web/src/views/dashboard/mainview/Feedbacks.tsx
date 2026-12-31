import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { RoundedTabs } from "../../../components/tabs/RoundedTabs";
import { FeedbackCard } from "../../../components/cards/FeedbackCard";
import profilePic from './../../../assets/person.png'
import { useFetchFeedbacks } from "../../../hooks/api/useFetchFeedbacks";
import { useEffect, useState, useRef } from 'react';
import { formatDate } from "../../../util/timeUtils";

const tabs = [
    { key: 'today', label: 'Today' },
    { key: 'this_week', label: 'This Week' },
    { key: 'this_month', label: 'This Month' },
];

// how many days each tab covers, counting back from today
const TAB_DAYS: Record<string, number> = { today: 1, this_week: 7, this_month: 30 };

export const Feedbacks = () => {
    const { fetchRange, feedbacks, setFeedbacks } = useFetchFeedbacks();
    const [currentTab, setCurrentTab] = useState<string>('today');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const latestRequest = useRef(0);

    const loadPage = async (tab: string, targetPage: number) => {
        const requestId = ++latestRequest.current;
        setLoading(true);
        setError(null);

        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - (TAB_DAYS[tab] - 1));

        try {
            const response = await fetchRange(start, end, targetPage);
            if (requestId !== latestRequest.current) return; // another tab was picked
            setFeedbacks(prev => targetPage === 1 ? response.data : [...prev, ...response.data]);
            setTotal(response.total);
            setPage(targetPage);
        } catch (err) {
            console.error("Failed to fetch feedbacks:", err);
            if (requestId === latestRequest.current) setError("Could not load feedbacks.");
        }
        if (requestId === latestRequest.current) setLoading(false);
    };

    useEffect(() => {
        const loadTab = async () => {
            setFeedbacks([]); // Clear data for the new tab
            setTotal(0);
            await loadPage(currentTab, 1);
        };
        loadTab();
    }, [currentTab]);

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
            {feedbacks.length > 0 ? (
                feedbacks.map((item) => (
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
                !loading && !error && (
                    <div className="text-center py-5 text-muted" style={{ gridColumn: 'span 3' }}>
                        No feedbacks found for {tabs.find(t => t.key === currentTab)?.label}.
                    </div>
                )
            )}

            <div className="text-center py-3" style={{ gridColumn: 'span 3' }}>
                {error && <div className="text-danger mb-2">{error}</div>}
                {loading ? (
                    <div className="spinner-border text-primary" role="status"></div>
                ) : feedbacks.length > 0 && (
                    <>
                        <small className="text-muted d-block mb-2">Showing {feedbacks.length} of {total}</small>
                        {feedbacks.length < total && (
                            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => loadPage(currentTab, page + 1)}>
                                Load more
                            </button>
                        )}
                    </>
                )}
            </div>

        </GridContainer>
    );
};