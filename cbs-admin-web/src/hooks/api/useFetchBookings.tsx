import type { BookingTransactionListDTO } from "../../dto/bookingTransactionDto";
import { useAjax } from "../useAjax";


export const useFetchBookings = () => {
    const fetch = async () => {
        const bookingTransactions = await useAjax().get("admin/bookings") as BookingTransactionListDTO;

        bookingTransactions.data.forEach( e => {
            e.date_time_locale = new Date(e.date).toLocaleString();
        });
        
        return bookingTransactions;
    }

    const headers = [
        {
            key : 'date_time_locale',
            label : 'Date & Time'
        },
        {
            key : 'student_name',
            label : 'Student Name'
        },
        {
            key : 'faculty_name',
            label : 'Faculty Name'
        },
        {
            key : 'priority',
            label : 'Priority Level'
        },
        {
            key : 'status',
            label : 'Status'
        },
        {
            key : 'topic',
            label : 'Topic'
        }
    ];

    return {fetch, headers}
}