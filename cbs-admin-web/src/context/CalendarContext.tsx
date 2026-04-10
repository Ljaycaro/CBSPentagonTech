import React, { createContext, useContext, useState, type ReactNode } from 'react';

type CalendarRange = 'day' | 'week' | 'month';

interface CalendarContextType {
    selectedDate: Date;
    range: CalendarRange;
    setSelectedDate: (date: Date) => void;
    setRange: (range: CalendarRange) => void;
}

const CalendarContext = createContext<CalendarContextType | undefined>(undefined);

export const CalendarProvider = ({ children }: { children: ReactNode }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [range, setRange] = useState<CalendarRange>('month');

    return (
        <CalendarContext.Provider value={{ selectedDate, range, setSelectedDate, setRange }}>
            {children}
        </CalendarContext.Provider>
    );
};

export const useCalendarContext = () => {
    const context = useContext(CalendarContext);
    if (!context) throw new Error("useCalendarContext must be used within a CalendarProvider");
    return context;
};