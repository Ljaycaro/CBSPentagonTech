import { useState, useEffect } from "react";
import { data } from "react-router-dom";
import { useFetchBookings, type BookingInterface } from "../../hooks/api/useFetchBookings";

export const MinifiedBookings = () => {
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
            <div className="d-flex w-100 justify-content-between align-items-center mb-3">
                <h5 className="m-0 text-secondary">Recent Bookings</h5>
                <a href="#" className="text-decoration-none">View All</a>
            </div>
            <div className="d-flex flex-column w-100" style={{overflowY: 'auto'}}>
                <div className="d-flex w-100 justify-content-between align-items-center mb-2">
                    {headers.map( (h) => (
                        <h6 key={h.key} className="m-0 text-gray-500" style={{width: '20%'}}>{h.label}</h6>
                    ))}
                </div>
                {
                    filteredData.map( (booking, idx) => (
                        <div key={idx} className="d-flex w-100 justify-content-between align-items-center mb-2">
                            <p className="m-0" style={{width: '20%'}}>{booking.studentName}</p>
                            <p className="m-0" style={{width: '20%'}}>{booking.facultyName}</p>
                            <p className="m-0" style={{width: '20%'}}>{booking.priorityLevel}</p>
                            <p className="m-0" style={{width: '20%'}}>{booking.status}</p>
                            <p className="m-0" style={{width: '20%'}}>{booking.dateTime}</p>
                        </div>
                    ))
                }
            </div>
        </div>
    );
}