import { useEffect, useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { useFetchBookings, type BookingInterface } from "../../../hooks/api/useFetchBookings";
import { useTabs } from "../../../hooks/useTabs";
import { MinifiedBookings } from "../../components/MinifiedBookings";
import { MinifiedFeedbacks } from "../../components/MinifiedFeedbacks";

export const Calendar = () => {

    const {tabsElement : tabs, currentTab} = useTabs([
        {id: 'feedback', label: 'Feedback'},
        {id: 'bookings', label: 'Bookings'},
    ]);

    

    return (
        <>
            <GridContainer nCol={5}>
                <h3 className="m-0 text-primary">Calendar</h3>
                <SummaryCard expandOnHover={false}  hasCard={true} colStartEnd={['1', '2']} rowStartEnd={['2', '6']} className="d-flex flex-column align-items-center justify-content-between">
                    {tabs()}
                    {
                        (currentTab == 'feedback') ? <MinifiedFeedbacks/> : <MinifiedBookings/>
                    }
                </SummaryCard>

                <SummaryCard expandOnHover={false} hasCard={true} className="d-flex flex-row justify-content-between p-4" colStartEnd={['2', '6']} rowStartEnd={['2', '6']}>
                    
                </SummaryCard>

            </GridContainer>
        </>
    );
}