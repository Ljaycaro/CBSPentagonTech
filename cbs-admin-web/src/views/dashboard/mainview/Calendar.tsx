import { useEffect, useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { useFetchBookings, type BookingInterface } from "../../../hooks/api/useFetchBookings";
import { useTabs } from "../../../hooks/useTabs";
import { MinifiedBookings } from "../../components/MinifiedBookings";
import { MinifiedFeedbacks } from "../../components/MinifiedFeedbacks";
import { CalendarTable, CBSTable } from "../../../components/table/Table";

export const Calendar = () => {

    const {tabsElement : tabs, currentTab} = useTabs([
        {id: 'feedback', label: 'Feedback'},
        {id: 'bookings', label: 'Bookings'},
    ]);



    

    return (
        <>
            <GridContainer nCol={8}>
                <h3 className="m-0 text-primary">Calendar</h3>
                <SummaryCard hasBorder={true} expandOnHover={false}  hasCard={true} colStartEnd={['1', '3']} rowStartEnd={['2', '5']} className="d-flex flex-column align-items-center justify-content-between" maxHeight="75vh">
                    {tabs(true)}
                    {
                        (currentTab == 'feedback') ? <MinifiedFeedbacks/> : <MinifiedBookings/>
                    }
                </SummaryCard>

                <SummaryCard hasBorder={true} expandOnHover={false} hasCard={true} className="d-flex flex-column p-4" colStartEnd={['3', '9']} rowStartEnd={['2', '5']}>
                        <CalendarTable></CalendarTable>
                </SummaryCard>

            </GridContainer>
        </>
    );
}
