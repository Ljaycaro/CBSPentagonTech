import { useEffect, useState } from "react";
import { useFetchBookings } from "../../hooks/api/useFetchBookings";
import type { BookingTransactionDTO } from "../../dto/bookingTransactionDto";

export const MinifiedFeedbacks = () => {

    const [searchRegEx, setSearchRegEx] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    const [filteredData, setFilteredData] = useState<BookingTransactionDTO[]>([]);
    const {fetch, headers} = useFetchBookings();
    
    useEffect(() => {
        const fetchData = async () => {
            try{
                const bookingTransactionList = await fetch();
                setFilteredData(bookingTransactionList.data);
            }catch(err){
                setFilteredData([]);
            }
        }
        fetchData();

    }, [searchRegEx, displayItemAs, filterBy, order]);

    return (
        <div className="d-flex flex-column w-100 h-100" style={{overflowY: 'auto'}}>
            <div className="d-flex flex-column w-100" >
                {
                    filteredData.map( (booking, idx) => (
                        <div key={idx} className="d-flex w-100 justify-content-between align-items-center mb-2 flex-column px-3 py-2" style={(idx !== filteredData.length - 1) ? feedBorder : {}}>
                            
                            <div className="d-flex flex-row my-2 w-100">
                                <div className="w-25 d-flex justify-content-center align-items-center"><img className="rounded-circle me-2" src="https://i.pravatar.cc/300" alt="User Avatar" style={{ width: '60%', borderRadius: '50%'}} /></div>
                                <div className="d-flex flex-column w-75">
                                    <h6 className="m-0"><b>{booking.student_name}</b></h6>
                                    <p className="m-0 text-secondary"><b>To:</b> <u>{booking.faculty_name} ( CS-EPC 322 )</u></p>
                                    <div className="">
                                        <p className=" text-truncate m-0">Lorem ipsum dolor sit amet connecitur. Lorem ipsum dolor sit amet connecitur. Lorem ipsum dolor sit amet connecitur. Lorem ipsum dolor sit amet connecitur</p>
                                    </div>                                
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
    borderBottom: '0.5px solid lightgray',
}
