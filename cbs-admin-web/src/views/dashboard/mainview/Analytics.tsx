import { useEffect, useState, useMemo } from "react";
import { Box, CircularProgress, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { LineChart } from '@mui/x-charts/LineChart';
import { SummaryCard, SummaryCardIcon } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { BookingTable } from "../../../components/table/Table";
import { useFetchBookings } from "../../../hooks/api/useFetchBookings";
import { useFetchAnalytics } from "../../../hooks/api/useFetchAnalytics";
import type { AnalyticsDayDTO } from "../../../dto/analyticsDto";

type ViewType = 'daily' | 'weekly' | 'monthly';

// Length of the windows the Demand Trend card compares.
const TREND_DAYS: Record<ViewType, number> = { daily: 1, weekly: 7, monthly: 30 };

const toDateKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const addDays = (key: string, days: number) => {
    const date = new Date(`${key}T00:00:00`);
    date.setDate(date.getDate() + days);
    return toDateKey(date);
};

// Bookings in the window ending on `endKey`, minus the equally long window before it.
// Equal windows avoid comparing a part-finished week or month with a full one.
const demandTrend = (days: AnalyticsDayDTO[], length: number, endKey: string, startKey: string | null) => {
    const currentStart = addDays(endKey, 1 - length);
    const previousStart = addDays(currentStart, -length);
    if (startKey && startKey > previousStart) return null; // selected range is too short to compare

    const count = (from: string, to: string) => days
        .filter(d => d.date >= from && d.date <= to)
        .reduce((sum, d) => sum + d.high + d.medium + d.low, 0);

    return count(currentStart, endKey) - count(previousStart, addDays(currentStart, -1));
};

// Groups the per-day counts into the selected period. Days arrive oldest first.
const groupByPeriod = (days: AnalyticsDayDTO[], view: ViewType) => {
    const periods = new Map<string, { label: string; total: number; high: number; medium: number; low: number }>();

    days.forEach((day) => {
        const date = new Date(`${day.date}T00:00:00`);
        if (view === 'weekly') date.setDate(date.getDate() - date.getDay());

        const label = view === 'monthly'
            ? date.toLocaleString('default', { month: 'short', year: 'numeric' })
            : `${view === 'weekly' ? 'Wk ' : ''}${date.toLocaleDateString('default', { month: 'short', day: 'numeric' })}`;
        // the key keeps the same day/week of different years apart
        const key = view === 'monthly' ? label : date.toDateString();

        const period = periods.get(key) ?? { label, total: 0, high: 0, medium: 0, low: 0 };
        period.high += day.high;
        period.medium += day.medium;
        period.low += day.low;
        period.total += day.high + day.medium + day.low;
        periods.set(key, period);
    });

    return [...periods.values()];
};

export const Analytics = () => {
    const [view, setView] = useState<ViewType>('monthly');
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);

    const { headers: bookingHeaders } = useFetchBookings();
    const { data, error, loading, fetch: fetchAnalytics } = useFetchAnalytics();

    useEffect(() => {
        fetchAnalytics(startDate, endDate);
    }, [startDate, endDate]);

    const periods = useMemo(() => groupByPeriod(data?.days ?? [], view), [data, view]);

    const recentBookings = useMemo(
        () => (data?.recent_bookings ?? []).map((b) => ({
            ...b,
            date_time_locale: new Date(`${b.date}T${b.time_start}`).toLocaleString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
            })
        })),
        [data]
    );

    // Insight metrics for the summary cards
    const insights = useMemo(() => {
        if (!data?.days.length) return null;

        const high = periods.reduce((sum, p) => sum + p.high, 0);
        const total = periods.reduce((sum, p) => sum + p.total, 0);
        const highPct = total ? Math.round((high / total) * 100) : 0;

        return {
            total,
            highPct,
            avgPerDay: Math.round(total / Math.max(1, data.days.length))
        };
    }, [data, periods]);

    // Compares up to today unless an end date is picked
    const trendResult = useMemo(
        () => demandTrend(data?.days ?? [], TREND_DAYS[view], endDate ?? toDateKey(new Date()), startDate),
        [data, view, startDate, endDate]
    );

    // Chart series
    const chartAnalytics = useMemo(() => {
        // upcoming bookings are left out unless an end date is picked
        const lastDay = endDate ?? toDateKey(new Date());
        const periods = groupByPeriod((data?.days ?? []).filter(d => d.date <= lastDay), view);
        if (!periods.length) return null;

        const totalData = periods.map(p => p.total);
        const lastVal = totalData[totalData.length - 1];
        const trend = lastVal - (totalData[totalData.length - 2] ?? lastVal);

        return {
            labels: [...periods.map(p => p.label), "Forecast A", "Forecast B"],
            series: [
                { data: totalData, label: 'Total', area: true, color: '#0d6efd' },
                { data: periods.map(p => p.high), label: 'High Priority', area: true, color: '#dc3545' },
                { data: periods.map(p => p.medium), label: 'Medium Priority', area: true, color: '#ffc107' },
                { data: periods.map(p => p.low), label: 'Low Priority', area: true, color: '#198754' },
                {
                    data: [
                        ...Array(totalData.length - 1).fill(null),
                        lastVal,
                        Math.max(0, lastVal + trend),
                        Math.max(0, lastVal + trend * 2)
                    ],
                    label: 'Projection',
                    color: '#6c757d',
                    connectNulls: true,
                    lineStyle: { strokeDasharray: '5 5' }
                }
            ]
        };
    }, [data, view, endDate]);

    const isLoading = loading && !data; // later refetches keep the old figures on screen
    const trend = trendResult ?? 0;
    const trendEnd = endDate ? `to ${endDate}` : 'to today';
    const trendWindow = view === 'daily'
        ? `on ${endDate ?? 'today'} than the day before`
        : `in the ${TREND_DAYS[view]} days ${trendEnd} than in the ${TREND_DAYS[view]} before`;

    return (
        <GridContainer>

            {/* HEADER */}
            <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '5']} className="d-flex align-items-center">
                <h3 className="m-0 text-primary">System Analytics</h3>
                {error && <small className="text-danger ms-3">{error}</small>}
            </SummaryCard>

            {/* SUMMARY CARDS */}
            <SummaryAnalyticCard
                title="Demand Trend"
                figure={trendResult ?? '—'}
                description={
                    trendResult === null ? "Pick a longer date range to compare."
                    : trend > 0 ? `${trend} more bookings ${trendWindow}.`
                    : trend < 0 ? `${-trend} fewer bookings ${trendWindow}.`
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
                figure={data?.total_faculty ?? 0}
                description="Active faculty members."
                icon={<SummaryCardIcon.Person seed="faculty" />}
                isLoading={isLoading}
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
                {!isLoading && <small className="text-muted">Showing {recentBookings.length} of {(insights?.total ?? 0).toLocaleString()} bookings</small>}
                {isLoading ? (
                    <Box className="d-flex justify-content-center align-items-center flex-grow-1 mt-5">
                        <CircularProgress />
                    </Box>
                ) : (
                    <BookingTable
                        className="mt-4"
                        header={bookingHeaders}
                        data={recentBookings}  // filtered by date range on the server, latest first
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