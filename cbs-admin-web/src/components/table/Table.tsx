interface TableHeader {
  key: string;
  label: string;
}

import React, { useEffect, useRef, useState } from "react";
import { useTabs } from "../../hooks/useTabs";
import { useCalendarContext } from "../../context/CalendarContext";
import type { PriorityLevelListDTO } from "../../dto/bookingTransactionDto";
import { formatDate } from "../../util/timeUtils";
import { useAjax } from "../../hooks/useAjax";

interface TableRow {
  [key: string]: any;
}

interface TableRow {
  key: string;
  cell: React.ReactNode;
}

export interface TableProp {
  header: TableHeader[];
  data: TableRow[];
  className?: string;
  borderRadiusBottom?: boolean;
}

export const CBSTable = (props: TableProp) => {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const [scrollbarWidth, setScrollbarWidth] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = bodyRef.current;
      const scrollW = el ? el.offsetWidth - el.clientWidth : 0;
      setScrollbarWidth(scrollW);
    };
    update();
    const ro = new ResizeObserver(update);
    if (bodyRef.current) ro.observe(bodyRef.current);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [props.data]);

  return (
    <>
      <div
        className={"d-flex flex-column w-100 " + (props.className ?? "")}
        style={{ flex: 1, minHeight: 0, cursor: "pointer" }}
      >
        <div
          ref={headerRef}
          className="d-flex flex-row w-100"
          style={Object.assign(
            {},
            {
              height: "min-content",
              borderRadius: "12px",
              backgroundColor: "var(--light-blue-color)",
              paddingRight: scrollbarWidth ? `${scrollbarWidth}px` : undefined,
            },
            props.borderRadiusBottom === false
              ? { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
              : {},
          )}
        >
          {props.header.map((header) => {
            return (
              <div
                key={header.key}
                className="d-flex justify-content-center align-items-center py-3"
                style={{ flex: 1, minWidth: 0 }}
              >
                <h6 className="m-0 text">{header.label}</h6>
              </div>
            );
          })}
        </div>
        <div ref={bodyRef} style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
          {props.data.map((row) => {
            return (
              <div
                key={row.key}
                className="d-flex w-100 justify-content-center align-items-center"
                style={{}}
              >
                {row.cell}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export interface BookingTableProps {
  header: TableHeader[] | string[];
  data: any[];
  className?: string;
}

export const BookingTable = (props: BookingTableProps) => {
  // Normalize header input so CBSTable receives { key, label } objects
  const header = (props.header as any).map((h: any, idx: number) => {
    return typeof h === "string" ? { key: String(idx), label: h } : h;
  });

  // Map incoming data rows into CBSTable rows; render cells according to header order
  const data = props.data.map((e, rowIndex) => {
    const cell = (
      <div className="d-flex flex-row w-100">
        {header.map((h: { key: string }, i: React.Key | null | undefined) => {
          const val = e[h.key];
          const isStatus = h.key === "status";
          const isPriority = h.key === "priority";
          let content: React.ReactNode;

          if (isStatus) {
            const status = String(val ?? "")
              .trim()
              .toLowerCase();
            let statusClass = "status-pending";
            if (status === "finished") statusClass = "status-finished";
            else if (status === "cancelled") statusClass = "status-cancelled";
            else if (
              status === "in progress" ||
              status === "inprogress" ||
              status === "in_progress"
            )
              statusClass = "status-in-progress";

            content = (
              <p className={`m-0 status-badge ${statusClass}`}>
                {String(val ?? "")}
              </p>
            );
          } else if (isPriority) {
            const pr = String(val ?? "")
              .trim()
              .toLowerCase();
            let prClass = "priority-low";
            if (pr === "high") prClass = "priority-high";
            else if (pr === "medium") prClass = "priority-medium";
            else if (pr === "low") prClass = "priority-low";

            content = (
              <p className={`m-0 status-badge ${prClass}`}>
                {String(val ?? "")}
              </p>
            );
          } else {
            content = <p className="m-0">{String(val ?? "")}</p>;
          }

          return (
            <div
              key={i}
              className="d-flex w-100 justify-content-center align-items-center py-3"
              style={{
                borderBottom: `${rowIndex < props.data.length - 1 ? "0.5px solid var(--light-gray-color)" : "none"}`,
              }}
              
              onClick={()=>{
                
                if (typeof e.onClick === "function") {
                  e.onClick();
                }
              
              }}
            
            >
              {content}
            </div>
          );
        })}
      </div>
    );
    return { key: e.key ?? `row-${rowIndex}`, cell };
  });

  return <CBSTable className={props.className} header={header} data={data} />;
};

interface CalendarTableProps {
  className?: string;
  initialDate?: Date;
  onSelectDay?: (date: Date) => void;
}

/* ---------------- Utilities ---------------- */

const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const startOfCalendar = (date: Date) => {
  const start = startOfMonth(date);
  const day = start.getDay(); // 0 = Sunday
  const result = new Date(start);
  result.setDate(start.getDate() - day);
  return result;
};

const addDays = (date: Date, days: number) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

export const CalendarTable: React.FC<CalendarTableProps> = ({
  className,
  initialDate = new Date(),
  onSelectDay,
}) => {
  const { selectedDate, setSelectedDate, setRange, bookings } = useCalendarContext(); // Use context
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(initialDate));
  const { tabsElement, currentTab } = useTabs([
    { id: "day", label: "Day" },
    { id: "week", label: "Week" },
    { id: "month", label: "Month" },
  ]);

  const {get} = useAjax();

  const [priorityLevel, setPriorityLevel] = useState<PriorityLevelListDTO | null>(null);

  /* ---------- Header ---------- */
  const header: TableHeader[] = [
    { key: "sun", label: "SUN" },
    { key: "mon", label: "MON" },
    { key: "tue", label: "TUE" },
    { key: "wed", label: "WED" },
    { key: "thu", label: "THU" },
    { key: "fri", label: "FRI" },
    { key: "sat", label: "SAT" },
  ];

  useEffect(() => {
    // Fetch priority levels for the current month
    const fetchPriorityLevels = async () => {
      try {
        const start_date = startOfCalendar(currentMonth);
        const number_of_days = 7 * 6 + 1; // 6 weeks to cover all possible month layouts

        const response = await get(`admin/booking-priority?start_date=${formatDate(start_date)}&number_of_days=${number_of_days}`);
        setPriorityLevel(response);

        console.info(response);
      }catch (error) {
      }
    }

    fetchPriorityLevels();
  }, [currentMonth]);

  const priorityForDay = (date: Date) => {
    let counts = { high: 0, medium: 0, low: 0 };
    if (!priorityLevel) return counts;

    const dateString = formatDate(date);

    const priorityCountData = priorityLevel.days.find( e=>e.date === dateString);

    // return default counts if null
    if(!priorityCountData) return counts;

    counts.high = priorityCountData.high;
    counts.medium = priorityCountData.medium;
    counts.low = priorityCountData.low;
    

    return counts;
  };

  useEffect(() => {
        setRange(currentTab as any);
    }, [currentTab, setRange]);

  /* ---------- Map rows like BookingTable ---------- */
  const data: TableRow[] = (() => {
    const start = startOfCalendar(currentMonth);

    return Array.from({ length: 6 }).map((_, weekIndex) => {
      const weekStart = addDays(start, weekIndex * 7);

      const cell = (
        <div className="d-flex flex-row w-100">
          {header.map((_, dayIndex) => {
            const date = addDays(weekStart, dayIndex);

            const isCurrentMonth = date.getMonth() === currentMonth.getMonth();

            const isSelected = date.toDateString() === selectedDate.toDateString();
            
            const dayPriority = priorityForDay(date);
            return (
              <div
                key={dayIndex}
                className="d-flex flex-column w-100 justify-content-between align-items-end p-2"
                style={{
                  height: "90px",
                  background: isSelected
                    ? "var(--light-blue-color)"
                    : "transparent",
                  cursor: "pointer",
                  borderLeft:
                    dayIndex > 0
                      ? "0.5px solid var(--light-gray-color)"
                      : "initial",
                  borderBottom:
                    weekIndex < 5
                      ? "0.5px solid var(--light-gray-color)"
                      : "initial",
                }}
                onClick={() => setSelectedDate(date)}
              >
                <span style={{ fontSize: 20, opacity: isCurrentMonth ? 1 : 0.4 }}>
                  {date.getDate()}
                </span>

                {/* Display indicators if there are bookings */}
                <div className="d-flex gap-1 mt-1">
                  {dayPriority.high > 0 && (
                    <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'red' }} title="High Priority" />
                  )}
                  {dayPriority.medium > 0 && (
                    <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'orange' }} title="Medium Priority" />
                  )}
                  {dayPriority.low > 0 && (
                    <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'green' }} title="Low Priority" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      );

      return {
        key: `week-${weekIndex}`,
        cell,
      };
    });
  })();

  /* ---------- Controls ---------- */

  const goToPreviousMonth = () =>
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
    );

  const goToNextMonth = () =>
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    );

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(startOfMonth(today));
    setSelectedDate(today);
  };

  /* ---------- Render ---------- */

  return (
    <div className={"d-flex flex-column w-100 " + (className ?? "")}>
      {/* Controls */}
      <div className="d-flex justify-content-between align-items-center mb-3 py-2">
        <button onClick={goToToday} className="text-secondary" style={{backgroundColor : 'transparent', border: 'none', fontWeight: '500'}}>Today</button>
        <div className="d-flex flex-row justify-content-between" style={{maxWidth: '500px', minWidth: '300px'}}>
          
          <i onClick={goToPreviousMonth} className="bi bi-chevron-left" style={{fontSize: '1.6rem', fontWeight : '700'}}></i>
          <p className="m-0 mx-2" style={{fontSize: '1.6rem', fontWeight: '700'}}>
            {currentMonth.toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </p>

          <i onClick={goToNextMonth} className="bi bi-chevron-right" style={{fontSize: '1.6rem', fontWeight : '700'}}></i>
        </div>

        <div className="d-flex" style={{maxWidth : '400px'}}>
          {tabsElement()}
        </div>
      </div>

      {/* Table */}
      <CBSTable
        className="flex-grow-1 h-100"
        header={header}
        data={data}
        borderRadiusBottom={false}
      />
    </div>
  );
};
