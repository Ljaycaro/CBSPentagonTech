import { SummaryCard, SummaryCardIcon } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { LineChart } from '@mui/x-charts/LineChart';
import { BookingTable } from "../../../components/table/Table";
import { useFetchBookings } from "../../../hooks/api/useFetchBookings";
import { useEffect, useState } from "react";
import { useAjax } from "../../../hooks/useAjax";
import type { StudentListDTO } from "../../../dto/studentDto";
import type { FacultyListDTO } from "../../../dto/facultyDto";
import type { BookingTransactionDTO, BookingTransactionListDTO } from "../../../dto/bookingTransactionDto";


export const Analytics = () => {

    const [students, setStudents] = useState<StudentListDTO | undefined>(undefined);
    const [facultyMembers, setFacultyMembers] = useState<FacultyListDTO | undefined>(undefined);
    const [bookingTransactions, setBookingTransactions] = useState<BookingTransactionListDTO | undefined>(undefined);
    const margin = { right: 24 };
    const uData = [4000, 3000, 2000, 2780, 1890, 2390, 3490];
    const pData = [2400, 1398, 9800, 3908, 4800, 3800, 4300];
    const xLabels = [
    'January',
    'Febuary',
    'March',
    'April',
    'May',
    'June',
    'July',
    ];

    const {fetch : fetchBooking, headers : bookingHeaders} = useFetchBookings();
    
    useEffect( ()=>{
        const fetchData = async () => {
            try{
                const students = await useAjax().get("admin/students");
                setStudents(students);

                const facultyMembers = await useAjax().get("admin/faculty");
                setFacultyMembers(facultyMembers);

                const bookingTransactions = await fetchBooking();
                setBookingTransactions(bookingTransactions);

            }catch(err){
                
            }
        }

        fetchData();
    }, []);

    return (
        <>
            <GridContainer>
                <SummaryCard height="48px" hasCard={false} colStartEnd={['1', '5']} className="d-flex align-items-center">
                    <h3 className="m-0 text-primary">Analytics</h3>
                </SummaryCard>
                
                <SummaryAnalyticCard title={"Total Students"} figure={students?.total ?? 0} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Faculty Members"} figure={facultyMembers?.total ?? 0} comment={""} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Bookings ( This Month )"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
     
                <SummaryCard height="512px" rowStartEnd={['3', '5']} colStartEnd={['1', '5']} className="d-flex flex-column shadow p-3">
                    <h3 className="m-0 text-primary">Visualization Chart</h3>
                    <LineChart
                        series={[
                            { data: pData, label: 'Bookings Per Month' },
                            
                        ]}
                        xAxis={[{ scaleType: 'point', data: xLabels }]}
                        yAxis={[{ width: 50 }]}
                        margin={margin}
                        style={{cursor: 'pointer'}}
                        />
                </SummaryCard>
                <SummaryCard height="512px" rowStartEnd={['5', '7']} colStartEnd={['1', '5']} className="d-flex flex-column shadow p-3">
                    <h3 className="m-0 text-primary">Recent Booking Transactions</h3>
                    <BookingTable className="mt-4" header={bookingHeaders} data={bookingTransactions?.data ?? []}/>
                </SummaryCard>



            </GridContainer>
                    
            
        </>
    );
}

const SummaryAnalyticCard = ({title, figure, comment, icon} : {title : string, figure : number, comment : string, icon : React.ReactNode}) => {
    return (
        <>
            <SummaryCard height="160px" className="p-3 d-flex flex-column shadow">
                <div className="d-flex h-75 w-100">
                    <div className="d-flex w-100 flex-column">
                        <h6 className="m-0 text-primary">{title}</h6>
                        <h1 className="m-0">{figure}</h1>
                    </div>
                    <div className="d-flex justify-content-end w-25">
                        {icon}
                    </div>
                </div>
                <div className="d-flex h-25">
                    <p className="m-0">{comment}</p>
                </div>
            </SummaryCard>
        </>
    );
}