import { SummaryCard, SummaryCardIcon } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import Box from '@mui/material/Box';
import { LineChart } from '@mui/x-charts/LineChart';
import { BookingTable, CBSTable } from "../../../components/table/Table";


export const Analytics = () => {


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

    return (
        <>
            <GridContainer>
                <SummaryCard height="48px" hasCard={false} colStartEnd={['1', '5']} className="d-flex align-items-center">
                    <h3 className="m-0 text-primary">Analytics</h3>
                </SummaryCard>
                
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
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
                    <BookingTable className="mt-4" header={bookingHeaders} data={bookingData}/>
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