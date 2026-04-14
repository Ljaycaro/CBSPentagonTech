import React, { createContext, useContext, useState, type ReactNode } from 'react';
import type { BookingTransactionDTO, BookingTransactionListDTO } from '../dto/bookingTransactionDto';

type CalendarRange = 'day' | 'week' | 'month';

interface CalendarContextType {
    selectedDate: Date;
    range: CalendarRange;
    bookings: BookingTransactionDTO[];
    setSelectedDate: (date: Date) => void;
    setRange: (range: CalendarRange) => void;
    setBookings: (bookings: BookingTransactionDTO[]) => void;
}

const CalendarContext = createContext<CalendarContextType | undefined>(undefined);

export const CalendarProvider = ({ children }: { children: ReactNode }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [range, setRange] = useState<CalendarRange>('month');
    const [bookings, setBookings] = useState<BookingTransactionDTO[]>([]);

    return (
        <CalendarContext.Provider value={{ selectedDate, range, bookings, setBookings, setSelectedDate, setRange }}>
            {children}
        </CalendarContext.Provider>
    );
};

export const useCalendarContext = () => {
    const context = useContext(CalendarContext);
    if (!context) throw new Error("useCalendarContext must be used within a CalendarProvider");
    return context;
};