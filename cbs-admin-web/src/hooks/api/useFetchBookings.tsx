export interface BookingInterface {
    studentName : string,
    facultyName : string,
    dateTime : string,
    priorityLevel : string,
    status : string
}

export const useFetchBookings = () => {
    const fetch = async () => {
        const data = [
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
                
        return data as BookingInterface[];
    }

    const headers = [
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

    return {fetch, headers}
}