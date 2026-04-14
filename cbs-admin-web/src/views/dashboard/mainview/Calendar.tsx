import { useEffect, useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { useFetchBookings } from "../../../hooks/api/useFetchBookings";
import { useTabs } from "../../../hooks/useTabs";
import { MinifiedBookings } from "../../components/MinifiedBookings";
import { MinifiedFeedbacks } from "../../components/MinifiedFeedbacks";
import { CalendarTable } from "../../../components/table/Table";
import { CalendarProvider } from "../../../context/CalendarContext";

export const Calendar = () => {

    const {tabsElement : tabs, currentTab} = useTabs([
        {id: 'feedback', label: 'Feedback'},
        {id: 'bookings', label: 'Bookings'},
    ]);
   

    return (
        <>
            <CalendarProvider> {/* Wrap here */}
                <GridContainer nCol={8}>
                    <h3 className="m-0 text-primary">Calendar</h3>
                    <SummaryCard colStartEnd={['1', '3']} rowStartEnd={['2', '5']} maxHeight="75vh" hasCard={true} expandOnHover={false}>
                        {tabs(true)}
                        {currentTab === 'feedback' ? <MinifiedFeedbacks /> : <MinifiedBookings />}
                    </SummaryCard>

                    <SummaryCard className="d-flex flex-column p-4" colStartEnd={['3', '9']} rowStartEnd={['2', '5']} expandOnHover={false} hasCard={true}>
                        <CalendarTable />
                    </SummaryCard>
                </GridContainer>
            </CalendarProvider>
        </>
    );
}
