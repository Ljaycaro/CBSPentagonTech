import { useEffect, useState, useMemo } from "react";
import { Box, CircularProgress, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { LineChart } from '@mui/x-charts/LineChart';
import { SummaryCard, SummaryCardIcon } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { BookingTable } from "../../../components/table/Table";
import { useFetchBookings } from "../../../hooks/api/useFetchBookings";
import { useFetchStudents } from "../../../hooks/api/useFetchStudents";
import { useFetchFaculty } from "../../../hooks/api/useFetchFaculty";

type ViewType = 'daily' | 'weekly' | 'monthly';

const getTimeframe = (view: ViewType) => {
    switch (view) {
        case 'daily': return 'day';
        case 'weekly': return 'week';
        case 'monthly': return 'month';
        default: return '';
    }
};

export const Analytics = () => {
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [view, setView] = useState<ViewType>('monthly');
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);

    const { fetch: fetchBooking, headers: bookingHeaders, bookings } = useFetchBookings();
    const { fetch: fetchStudents, students } = useFetchStudents();
    const { fetch: fetchFaculty, facultyMembers, total: totalFaculty, hasMore: facultyLoading } = useFetchFaculty();

    useEffect(() => {
        const init = async () => {
            try {
                await Promise.all([
                    fetchStudents(1),
                    fetchFaculty(1),
                    fetchBooking(1, true)
                ]);
                setIsDataLoaded(true);
            } catch (err) {
                console.error("Fetch Error:", err);
                setIsDataLoaded(true);
            }
        };
        init();
    }, []);

    // Filtered + sorted bookings (drives both the chart and the transaction log)
    const filteredBookings = useMemo(() => {
        if (!bookings) return [];
        return bookings
            .filter((b: any) => {
                const date = new Date(b.date_time_locale);
                if (startDate && date < new Date(startDate)) return false;
                if (endDate && date > new Date(endDate)) return false;
                return true;
            })
            .sort((a: any, b: any) =>
                new Date(b.date_time_locale).getTime() - new Date(a.date_time_locale).getTime()
            );
    }, [bookings, startDate, endDate]);

    // Insight metrics derived from filtered bookings
    const insights = useMemo(() => {
        if (!filteredBookings.length) return null;
 
        let high = 0, medium = 0, low = 0;
        filteredBookings.forEach((b: any) => {
            const p = b.priority?.toLowerCase();
            if (p === 'high') high++;
            else if (p === 'medium') medium++;
            else low++;
        });
 
        const total = filteredBookings.length;
        const highPct = total ? Math.round((high / total) * 100) : 0;
 
        // Bucket bookings using the same logic as the chart (respects daily/weekly/monthly view)
        const periodMap: Record<string, number> = {};
        filteredBookings.forEach((b: any) => {
            const date = new Date(b.date_time_locale);
            let label = "";
            if (view === 'daily') {
                label = date.toLocaleDateString('default', { month: 'short', day: 'numeric' });
            } else if (view === 'weekly') {
                const firstDay = new Date(date.setDate(date.getDate() - date.getDay()));
                label = `Wk ${firstDay.toLocaleDateString('default', { month: 'short', day: 'numeric' })}`;
            } else {
                label = date.toLocaleString('default', { month: 'short', year: 'numeric' });
            }
            periodMap[label] = (periodMap[label] || 0) + 1;
        });
        const periodCounts = Object.keys(periodMap)
            .sort((a, b) => new Date(a.replace('Wk ', '')).getTime() - new Date(b.replace('Wk ', '')).getTime())
            .map(k => periodMap[k]);
        const lastPeriod = periodCounts[periodCounts.length - 1] || 0;
        const prevPeriod = periodCounts[periodCounts.length - 2] || lastPeriod;
        const trend = lastPeriod - prevPeriod;
 
        const uniqueDays = new Set(
            filteredBookings.map((b: any) => new Date(b.date_time_locale).toDateString())
        ).size;
        const avgPerDay = Math.round(total / Math.max(1, uniqueDays));
 
        return { total, high, medium, low, highPct, trend, avgPerDay };
    }, [filteredBookings, view]);

    // Chart analytics derived from filtered bookings
    const chartAnalytics = useMemo(() => {
        if (!filteredBookings.length) return null;

        const stats: Record<string, { total: number; high: number; medium: number; low: number }> = {};

        filteredBookings.forEach((b: any) => {
            const date = new Date(b.date_time_locale);
            let label = "";

            if (view === 'daily') {
                label = date.toLocaleDateString('default', { month: 'short', day: 'numeric' });
            } else if (view === 'weekly') {
                const firstDay = new Date(date.setDate(date.getDate() - date.getDay()));
                label = `Wk ${firstDay.toLocaleDateString('default', { month: 'short', day: 'numeric' })}`;
            } else {
                label = date.toLocaleString('default', { month: 'short', year: 'numeric' });
            }

            if (!stats[label]) stats[label] = { total: 0, high: 0, medium: 0, low: 0 };
            const priority = b.priority?.toLowerCase();
            stats[label].total++;
            if (priority === 'high') stats[label].high++;
            else if (priority === 'medium') stats[label].medium++;
            else stats[label].low++;
        });

        const sortedLabels = Object.keys(stats).sort((a, b) =>
            new Date(a.replace('Wk ', '')).getTime() - new Date(b.replace('Wk ', '')).getTime()
        );

        const totalData = sortedLabels.map(l => stats[l].total);
        const highData = sortedLabels.map(l => stats[l].high);
        const mediumData = sortedLabels.map(l => stats[l].medium);
        const lowData = sortedLabels.map(l => stats[l].low);

        const lastVal = totalData[totalData.length - 1] || 0;
        const prevVal = totalData[totalData.length - 2] || lastVal;
        const trend = lastVal - prevVal;

        const projectionLabels = [...sortedLabels, "Forecast A", "Forecast B"];
        const projectionData = [
            ...Array(totalData.length - 1).fill(null),
            lastVal,
            Math.max(0, lastVal + trend),
            Math.max(0, lastVal + trend * 2)
        ];

        return {
            labels: projectionLabels,
            highPeak: Math.max(...highData),
            forecast: projectionData[projectionData.length - 1],
            series: [
                { data: totalData, label: 'Total', area: true, color: '#0d6efd' },
                { data: highData, label: 'High Priority', area: true, color: '#dc3545' },
                { data: mediumData, label: 'Medium Priority', area: true, color: '#ffc107' },
                { data: lowData, label: 'Low Priority', area: true, color: '#198754' },
                {
                    data: projectionData,
                    label: 'Projection',
                    color: '#6c757d',
                    connectNulls: true,
                    lineStyle: { strokeDasharray: '5 5' }
                }
            ]
        };
    }, [filteredBookings, view]);

    const isLoading = !isDataLoaded;
    const trend = insights?.trend ?? 0;

    return (
        <GridContainer>

            {/* HEADER */}
            <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '5']} className="d-flex align-items-center">
                <h3 className="m-0 text-primary">System Analytics</h3>
            </SummaryCard>

            {/* SUMMARY CARDS */}
            <SummaryAnalyticCard
                title="Demand Trend"
                figure={trend}
                description={
                    trend > 0 ? `Booking is increasing by ${trend} transactions per ${getTimeframe(view)}.`
                    : trend < 0 ? `Booking is dropping by ${trend} transactions per ${getTimeframe(view)}.`
                    : "Booking demand is stable."
                }
                icon={<SummaryCardIcon.Person seed="trend" />}
                isLoading={isLoading}
            />

            <SummaryAnalyticCard
                title="High Priority Ratio"
                figure={`${insights?.highPct ?? 0}%`}
                description="Percentage of urgent requests."
                icon={<SummaryCardIcon.Person seed="alert" />}
                isLoading={isLoading}
            />

            <SummaryAnalyticCard
                title="Daily Booking Insight"
                figure={insights?.avgPerDay ?? 0}
                description="Average bookings per day."
                icon={<SummaryCardIcon.Person seed="load" />}
                isLoading={isLoading}
            />

            <SummaryAnalyticCard
                title="Faculty Density"
                figure={totalFaculty}
                description="Active faculty members."
                icon={<SummaryCardIcon.Person seed="faculty" />}
                isLoading={isLoading || facultyLoading}
            />

            {/* PRIORITY BREAKDOWN CHART */}
            <SummaryCard expandOnHover={false} height="580px" rowStartEnd={['3', '5']} colStartEnd={['1', '5']} className="d-flex flex-column shadow p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h3 className="m-0 text-primary">Priority Breakdown</h3>
                        <p className="m-0 text-muted small">Tracking system demand</p>
                    </div>
                    <div className="d-flex align-items-center gap-3 flex-wrap justify-content-end">
                        <ToggleButtonGroup value={view} exclusive onChange={(_, v) => v && setView(v)} size="small">
                            <ToggleButton value="daily">Daily</ToggleButton>
                            <ToggleButton value="weekly">Weekly</ToggleButton>
                            <ToggleButton value="monthly">Monthly</ToggleButton>
                        </ToggleButtonGroup>
                        <div className="d-flex gap-2 align-items-center">
                            <p className="text-primary m-0">Start:</p>
                            <input
                                
                                type="date"
                                value={startDate ?? ""}
                                onChange={(e) => setStartDate(e.target.value || null)}
                                className="form-control form-control-sm"
                            />
                            <p className="text-primary m-0">End:</p>
                            <input
                                type="date"
                                value={endDate ?? ""}
                                onChange={(e) => setEndDate(e.target.value || null)}
                                className="form-control form-control-sm"
                            />
                        </div>
                    </div>
                </div>

                <Box sx={{ flexGrow: 1, minHeight: 0, width: '100%' }}>
                    {isLoading ? (
                        <Box className="d-flex justify-content-center align-items-center w-100 h-100">
                            <CircularProgress />
                        </Box>
                    ) : (
                        <LineChart
                            series={chartAnalytics?.series as any}
                            xAxis={[{ scaleType: 'point', data: chartAnalytics?.labels, tickLabelStyle: { fontSize: 11 } }]}
                            margin={{ right: 150, left: 50, top: 40, bottom: 50 }}
                            sx={{
                                width: '100%',
                                height: '100%',
                                '& .MuiAreaElement-root': { fillOpacity: '0.12 !important' },
                                '& .MuiLineElement-root': { strokeWidth: 3 },
                            }}
                            slotProps={{
                                legend: { direction: 'vertical', position: { vertical: 'middle', horizontal: 'end' } }
                            }}
                        />
                    )}
                </Box>
            </SummaryCard>

                        {/* TRANSACTION LOG */}
            <SummaryCard expandOnHover={false} height="512px" rowStartEnd={['5', '7']} colStartEnd={['1', '5']} className="d-flex flex-column shadow p-3">
                <h3 className="m-0 text-primary">Live Transaction Log</h3>
                {isLoading ? (
                    <Box className="d-flex justify-content-center align-items-center flex-grow-1 mt-5">
                        <CircularProgress />
                    </Box>
                ) : (
                    <BookingTable
                        className="mt-4"
                        header={bookingHeaders}
                        data={filteredBookings}  // filtered by date range, sorted most recent first
                    />
                )}
            </SummaryCard>

        </GridContainer>
    );
};

/**
 * Internal shared components
 */

const SummaryAnalyticCard = ({ title, figure, description, icon, isLoading }: any) => (
    <SummaryCard height="190px" className="p-3 d-flex flex-column shadow justify-content-between">
        <div className="d-flex justify-content-between align-items-start">
            <div>
                <h6 className="text-primary m-0 fw-bold" style={{ fontSize: '0.9rem' }}>{title}</h6>
                {isLoading ? (
                    <Box sx={{ mt: 1 }}><CircularProgress size={24} /></Box>
                ) : (
                    <h1 className="m-0" style={{ fontSize: '2.2rem', fontWeight: 700 }}>
                        {typeof figure === 'number' ? figure.toLocaleString() : figure}
                    </h1>
                )}
            </div>
            {icon}
        </div>
        <div className="border-top pt-2">
            <p className="m-0 text-muted" style={{ fontSize: '0.75rem', lineHeight: '1.4' }}>
                {description}
            </p>
        </div>
    </SummaryCard>
);

const DirectoryListItem = ({ icon, iconColor, name, subtext }: any) => (
    <div className="d-flex align-items-center p-2 border-bottom">
        <div className="bg-light rounded-circle p-2 me-3" style={{ width: '36px', height: '36px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <i className={`bi ${icon} ${iconColor}`}></i>
        </div>
        <div className="text-truncate">
            <p className="m-0 fw-bold small text-truncate">{name}</p>
            <p className="m-0 text-muted" style={{ fontSize: '0.7rem' }}>{subtext}</p>
        </div>
    </div>
);