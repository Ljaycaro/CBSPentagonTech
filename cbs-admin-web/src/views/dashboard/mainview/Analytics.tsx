import { useEffect, useState, useMemo } from "react";
import { Box, CircularProgress, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { LineChart } from '@mui/x-charts/LineChart';
import { SummaryCard, SummaryCardIcon } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { BookingTable } from "../../../components/table/Table";
import { useFetchBookings } from "../../../hooks/api/useFetchBookings";
import { useAjax } from "../../../hooks/useAjax";

type ViewType = 'daily' | 'weekly' | 'monthly';

export const Analytics = () => {
    const [students, setStudents] = useState<any>(undefined);
    const [facultyMembers, setFacultyMembers] = useState<any>(undefined);
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [view, setView] = useState<ViewType>('monthly');
    
    const { fetch: fetchBooking, headers: bookingHeaders, bookings } = useFetchBookings();
    const ajax = useAjax();

    useEffect(() => {
        const init = async () => {
            try {
                const [s, f] = await Promise.all([
                    ajax.get("admin/students"),
                    ajax.get("admin/faculty")
                ]);
                setStudents(s);
                setFacultyMembers(f);
                await fetchBooking(1, true);
                setIsDataLoaded(true);
            } catch (err) {
                console.error("Fetch Error:", err);
                setIsDataLoaded(true);
            }
        };
        init();
    }, []);

    const chartAnalytics = useMemo(() => {
        if (!bookings || bookings.length === 0) return null;

        const stats: Record<string, { total: number; high: number; medium: number; low: number }> = {};
        
        // 1. Unified aggregation for all priorities
        bookings.forEach((b: any) => {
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

        // 2. Trend Projection
        const projectionLabels = [...sortedLabels, "Forecast A", "Forecast B"];
        const lastVal = totalData[totalData.length - 1] || 0;
        const prevVal = totalData[totalData.length - 2] || lastVal;
        const trend = lastVal - prevVal;

        const projectionData = [
            ...Array(totalData.length - 1).fill(null),
            lastVal,
            Math.max(0, lastVal + trend),
            Math.max(0, lastVal + (trend * 2))
        ];

        return {
            labels: projectionLabels,
            highPeak: Math.max(...highData),
            forecast: projectionData[projectionData.length - 1],
            // Inside your chartAnalytics useMemo:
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
                    // Usually, projections aren't filled, but you can add area: true here too if desired
                }
            ]
        };
    }, [bookings, view]);

    const isLoading = !isDataLoaded || !bookings;

    return (
        <GridContainer>
            {/* Header: Spans full width */}
            <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center">
                <h3 className="m-0 text-primary">System Analytics</h3>
            </SummaryCard>

            {/* Top Row: 4 Analytic Cards */}
            <SummaryAnalyticCard 
                title="High Priority Peak" 
                figure={chartAnalytics?.highPeak ?? 0} 
                description="Highest volume of High Priority tickets."
                icon={<SummaryCardIcon.Person seed="students" />} 
            />
            <SummaryAnalyticCard 
                title="Forecasted Demand" 
                figure={Math.round(chartAnalytics?.forecast ?? 0)} 
                description={`Expected volume for the next ${view}.`}
                icon={<SummaryCardIcon.Person seed="forecast" />} 
            />
            <SummaryAnalyticCard 
                title="Student Reach" 
                figure={students?.total ?? 0} 
                description="Total active student accounts."
                icon={<SummaryCardIcon.Person seed="red" />} 
            />
            <SummaryAnalyticCard 
                title="Faculty Density" 
                figure={facultyMembers?.total ?? 0} 
                description="Active faculty members."
                icon={<SummaryCardIcon.Person seed="faculty" />} 
            />

            {/* Left Column: Chart (Rows 3-5) */}
            <SummaryCard expandOnHover={false} height="580px" rowStartEnd={['3', '5']} colStartEnd={['1', '4']} className="d-flex flex-column shadow p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h3 className="m-0 text-primary">Priority Breakdown</h3>
                        <p className="m-0 text-muted small">Tracking system demand</p>
                    </div>
                    <ToggleButtonGroup value={view} exclusive onChange={(_, v) => v && setView(v)} size="small">
                        <ToggleButton value="daily">Daily</ToggleButton>
                        <ToggleButton value="weekly">Weekly</ToggleButton>
                        <ToggleButton value="monthly">Monthly</ToggleButton>
                    </ToggleButtonGroup>
                </div>
                
                {/* The parent Box must have overflow: hidden and a relative position 
                    to act as a boundary for the SVG 
                */}
                <Box sx={{ 
                    flexGrow: 1, 
                    width: '100%', 
                    height: '100%', 
                    minHeight: 0, // Critical for flex containers to allow shrinking
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    position: 'relative',
                    overflow: 'hidden' 
                }}>
                    {isLoading ? <CircularProgress /> : (
                        <LineChart
                            series={chartAnalytics?.series as any}
                            xAxis={[{ 
                                scaleType: 'point', 
                                data: chartAnalytics?.labels, 
                                tickLabelStyle: { fontSize: 11 } 
                            }]}
                            // Use margin to give space for the legend on the right
                            margin={{ right: 150, left: 50, top: 40, bottom: 50 }} 
                            
                            // sx handles the internal styling
                            sx={{
                                '.MuiChartsSurface-root': { backgroundColor: '#ffffff', borderRadius: '12px' },
                                '& .MuiAreaElement-root': { fill: '#f0f0f0 !important', fillOpacity: 0.5 },
                                '& .MuiAreaElement-series-auto-generated-id-0': { fill: '#4682b4 !important', fillOpacity: 0.3 },
                                '& .MuiLineElement-root': { strokeWidth: 3 }
                            }}
                            slotProps={{
                                legend: { 
                                    direction: "vertical", 
                                    position: { vertical: 'middle', horizontal: 'right' }, 
                                    itemGap: 10, 
                                    labelStyle: { fontSize: 12 }, 
                                    padding: { left: 20 } 
                                }
                            }}
                        />
                    )}
                </Box>
            </SummaryCard>

            {/* Right Column: User Directory (Spans Rows 3-7) */}
            {/* FIXED: Increased column width to 4-6 (or 4-5 if your grid is 4-col) so side-by-side works */}
            <SummaryCard expandOnHover={false} height="1112px" rowStartEnd={['3', '7']} colStartEnd={['4', '6']} className="shadow p-4 d-flex flex-column">
                <h3 className="m-0 text-primary mb-4">User Directory Summary</h3>
                <div className="d-flex flex-column h-100">
                    {/* Top Section: Students */}
                    <div className="mb-5">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5 className="m-0 fw-bold">Recent Students</h5>
                            <SummaryCardIcon.Person seed="student_list" fontSize="1.1rem" />
                        </div>
                        <div className="overflow-auto" style={{ maxHeight: '400px' }}>
                            {students?.data?.slice(0, 10).map((student: any, idx: number) => (
                                <div key={idx} className="d-flex align-items-center p-2 border-bottom">
                                    <div className="bg-light rounded-circle p-2 me-3" style={{ width: '36px', height: '36px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                        <i className="bi bi-mortarboard text-primary"></i>
                                    </div>
                                    <div className="text-truncate">
                                        <p className="m-0 fw-bold small text-truncate">{student.name || 'Unnamed Student'}</p>
                                        <p className="m-0 text-muted tiny" style={{ fontSize: '0.7rem' }}>{student.email}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bottom Section: Faculty */}
                    <div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5 className="m-0 fw-bold">Active Faculty</h5>
                            <SummaryCardIcon.Person seed="faculty_list" fontSize="1.1rem" />
                        </div>
                        <div className="overflow-auto" style={{ maxHeight: '400px' }}>
                            {facultyMembers?.data?.slice(0, 10).map((faculty: any, idx: number) => (
                                <div key={idx} className="d-flex align-items-center p-2 border-bottom">
                                    <div className="bg-light rounded-circle p-2 me-3" style={{ width: '36px', height: '36px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                        <i className="bi bi-briefcase text-success"></i>
                                    </div>
                                    <div className="text-truncate">
                                        <p className="m-0 fw-bold small text-truncate">{faculty.name || 'Faculty Member'}</p>
                                        <p className="m-0 text-muted tiny" style={{ fontSize: '0.7rem' }}>{faculty.department}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </SummaryCard>

            {/* Left Column Bottom: Table (Rows 5-7) */}
            <SummaryCard expandOnHover={false} height="512px" rowStartEnd={['5', '7']} colStartEnd={['1', '4']} className="d-flex flex-column shadow p-3">
                <h3 className="m-0 text-primary">Live Transaction Log</h3>
                <BookingTable className="mt-4" header={bookingHeaders} data={bookings ?? []}/>
            </SummaryCard>
        </GridContainer>
    );
};

const SummaryAnalyticCard = ({ title, figure, description, icon }: any) => (
    <SummaryCard height="190px" className="p-3 d-flex flex-column shadow justify-content-between">
        <div className="d-flex justify-content-between align-items-start">
            <div>
                <h6 className="text-primary m-0 fw-bold" style={{ fontSize: '0.9rem' }}>{title}</h6>
                <h1 className="m-0" style={{ fontSize: '2.2rem', fontWeight: 700 }}>{figure.toLocaleString()}</h1>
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