import { useEffect, useState } from "react";
import { useFetchBookings, type BookingInterface } from "../../hooks/api/useFetchBookings";

export const MinifiedFeedbacks = () => {

    const [searchRegEx, setSearchRegEx] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    const [filteredData, setFilteredData] = useState<BookingInterface[]>([]);
    const {fetch, headers} = useFetchBookings();
    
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
        <div className="d-flex flex-column w-100 h-100">
            <div className="d-flex flex-column w-100" style={{overflowY: 'auto'}}>
                {
                    filteredData.map( (booking, idx) => (
                        <div key={idx} className="d-flex w-100 justify-content-between align-items-center mb-2" style={feedBorder}>
                            {/* <p className="m-0" style={{width: '20%'}}>{booking.studentName}</p>
                            <p className="m-0" style={{width: '20%'}}>{booking.facultyName}</p>
                            <p className="m-0" style={{width: '20%'}}>{booking.priorityLevel}</p>
                            <p className="m-0" style={{width: '20%'}}>{booking.status}</p>
                            <p className="m-0" style={{width: '20%'}}>{booking.dateTime}</p> */}
                            <div className="d-flex flex-row my-2">
                                <div className="p-1"><img className="rounded-circle mx-2" src="https://i.pravatar.cc/300" alt="User Avatar" style={{ width: '36px', height: '36px', borderRadius: '50%'}} /></div>
                                <div className="d-flex flex-column w-100">
                                    <h6 className="m-0"><b>{booking.studentName}</b></h6>
                                    <p className="m-0 text-secondary"><b>To:</b> <u>{booking.facultyName} ( CS-EPC 322 )</u></p>
                                </div>
                            </div>

                            
                        </div>
                    ))
                }
            </div>
        </div>
    );
}

const feedBorder : React.CSSProperties = {
    borderTop: '0.5px solid lightgray',
    padding: '0.5rem 1rem',
}