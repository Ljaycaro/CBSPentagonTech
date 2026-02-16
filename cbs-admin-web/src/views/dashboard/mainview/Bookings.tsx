import { useEffect, useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { SearchBar } from "../../../components/SearchBar";
import { ProfileCard } from "../../../components/cards/ProfileCard";
import { BookingTable } from "../../../components/table/Table";
import { useFetchBookings, type BookingInterface } from "../../../hooks/api/useFetchBookings";

export const Bookings = () => {

    const [searchRegEx, setSearchRegEx] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    const [filteredData, setFilteredData] = useState<BookingInterface[]>([]);
    const {fetch, headers} = useFetchBookings();

    const toggleDisplayItem = () => {
        if(displayItemAs == 'list') setDisplayItemAs('grid');
        else setDisplayItemAs('list');
    }

    useEffect(() => {
        const fetchData = async () => {
            try{
                const data = await fetch();
                setFilteredData(data);
            }catch(err){
                setFilteredData([]);
            }
        }
        fetchData();

    }, [searchRegEx, displayItemAs, filterBy, order]);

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
                            <ProfileCard key={idx} name={entry.studentName} description={`${entry.facultyName} - ${entry.priorityLevel} Priority ${entry.status}`} />
                        )
                    }) : (
                        <SummaryCard expandOnHover={false} hasCard={true} className="d-flex flex-row justify-content-between p-4" colStartEnd={['1', '6']} rowStartEnd={['3', '6']}>
                            <BookingTable className="mt-4" header={headers} data={filteredData}/>
                        </SummaryCard>
                    )
                }
            </GridContainer>
        </>
    );
}