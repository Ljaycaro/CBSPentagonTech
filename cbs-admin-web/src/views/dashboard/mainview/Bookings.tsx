import { useEffect, useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { SearchBar } from "../../../components/SearchBar";
import { ProfileCard } from "../../../components/cards/ProfileCard";
import { BookingTable } from "../../../components/table/Table";

export const Bookings = () => {

    const [searchRegEx, setSearchRegEx] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    const [filteredData, setFilteredData] = useState<{ name: string, program: string, yearLevel: string, collegeDepartment: string }[]>([]);


    const bookingData = [
        { studentName: 'Ava Collins', facultyName: 'Dr. Michael Ross', dateTime: '2025-12-01 09:00', priorityLevel: 'High', status: 'Finished' },
        { studentName: 'Luis Martinez', facultyName: 'Prof. Karen Lee', dateTime: '2025-12-02 11:30', priorityLevel: 'Low', status: 'Pending' },
        { studentName: 'Sofia Patel', facultyName: 'Dr. Emily Nguyen', dateTime: '2025-12-03 14:00', priorityLevel: 'Medium', status: 'In Progress' },
        { studentName: 'Ethan Brown', facultyName: 'Dr. Robert Chen', dateTime: '2025-12-04 10:15', priorityLevel: 'High', status: 'Cancelled' },
        { studentName: 'Maya Johnson', facultyName: 'Prof. Olivia Davis', dateTime: '2025-12-05 13:45', priorityLevel: 'Low', status: 'Finished' },
        { studentName: 'Noah Wilson', facultyName: 'Dr. Samuel Green', dateTime: '2025-12-06 08:30', priorityLevel: 'Medium', status: 'In Progress' },
        { studentName: 'Isabella Garcia', facultyName: 'Prof. Lucas Martin', dateTime: '2025-12-07 15:00', priorityLevel: 'High', status: 'Finished' },
        { studentName: 'Oliver Kim', facultyName: 'Dr. Hannah Scott', dateTime: '2025-12-08 09:45', priorityLevel: 'Low', status: 'Pending' },
        { studentName: 'Amelia Thompson', facultyName: 'Prof. William Turner', dateTime: '2025-12-09 12:00', priorityLevel: 'Medium', status: 'Finished' },
        { studentName: 'Liam Rodriguez', facultyName: 'Dr. Patricia Moore', dateTime: '2025-12-10 16:30', priorityLevel: 'High', status: 'In Progress' },
    ];

    const bookingHeaders = [
        {
            key : 'studentName',
            label : 'Student Name'
        },
        {
            key : 'facultyName',
            label : 'Faculty Name'
        },
        {
            key : 'dateTime',
            label : 'Date & Time'
        },
        {
            key : 'priorityLevel',
            label : 'Priority Level'
        },
        {
            key : 'status',
            label : 'Status'
        }
    ];

    const toggleDisplayItem = () => {
        if(displayItemAs == 'list') setDisplayItemAs('grid');
        else setDisplayItemAs('list');
    }

    // useEffect(() => {
    //     try {
    //         const searchExp = new RegExp(searchRegEx);
    //         const fd = data.filter((e) => e.name.match(searchExp));
    //         setFilteredData(fd);
    //     } catch (err) {
    //         setFilteredData(data);
    //     }
    // }, [searchRegEx, displayItemAs, filterBy, order]);

    return (
        <>
            <GridContainer nCol={5}>
                <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-between">
                    <h3 className="m-0 text-primary">Bookings</h3>

                    <div className='d-flex justify-content-center align-items-center h-100 w-25' style={{maxWidth: '400px', border: '0.25px solid lightgray', backgroundColor: 'var(--secondary-color)', borderRadius: '12px', cursor: 'pointer'}}>
                        
      
                        
                        <div className="d-flex w-100 justify-content-center align-items-center mx-2">
                            <i style={{fontSize: '1.2rem'}} className="bi bi-funnel"></i>
                            <h6 className="m-0 ms-2">Filter By</h6>
                        </div>
                        <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                        <div className="d-flex w-100 justify-content-around align-items-center">
                            {/* <i style={{fontSize: '1.2rem'}} className="bi bi-grid"></i> */}
                            <h6 className="m-0 text">A-Z</h6>
                            <i className="bi bi-chevron-compact-down" style={{fontSize: '1.25rem'}}></i>
                        </div>
                        <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                        <div className="d-flex w-100 justify-content-around align-items-center">
                            {/* <i style={{fontSize: '1.2rem'}} className="bi bi-grid"></i> */}
                            <h6 className="m-0 text">Date</h6>
                            <i className="bi bi-chevron-compact-down" style={{fontSize: '1.25rem'}}></i>
                        </div>
                        
                    </div>
                </SummaryCard>


                {
                    (displayItemAs == 'grid') ? 

                    filteredData.map( (entry, idx) => {
                        return (
                            <ProfileCard key={idx} name={entry.name} description={`${entry.program} - ${entry.yearLevel} Year ${entry.collegeDepartment}`} />
                        )
                    }) : (
                        <SummaryCard expandOnHover={false} hasCard={true} className="d-flex flex-row justify-content-between p-4" colStartEnd={['1', '6']} rowStartEnd={['3', '6']}>
                            <BookingTable className="mt-4" header={bookingHeaders} data={bookingData}/>
                        </SummaryCard>
                    )
                }
            </GridContainer>
        </>
    );
}