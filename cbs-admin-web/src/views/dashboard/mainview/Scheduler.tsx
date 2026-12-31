import { useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import type { ScheduleMode, SchedulePreviewDTO } from "../../../dto/scheduleDto";
import { useAjax } from "../../../hooks/useAjax";
import { formatDate } from "../../../util/timeUtils";

const PRIORITY_COLOR = { high: "danger", medium: "warning", low: "success" };

const daysFromToday = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return formatDate(date);
};

const slotLabel = (date: string, time: string) =>
    new Date(`${date}T${time}`).toLocaleString("en-US", {
        weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
    });

export const Scheduler = () => {
    const [startDate, setStartDate] = useState(daysFromToday(1));
    const [endDate, setEndDate] = useState(daysFromToday(14));
    const [mode, setMode] = useState<ScheduleMode>("requested");
    const [result, setResult] = useState<SchedulePreviewDTO | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const ajax = useAjax();

    const generate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const response = await ajax.post("admin/schedule/preview", { start_date: startDate, end_date: endDate, mode });
            if (response.error) setError(response.error);
            else setResult(response as SchedulePreviewDTO);
        } catch {
            setError("Could not generate a schedule.");
        }
        setLoading(false);
    };

    const moved = result?.proposals.filter(p => p.date !== p.requested_date || p.time_start !== p.requested_time).length ?? 0;
    const total = (result?.proposals.length ?? 0) + (result?.unscheduled.length ?? 0);

    return (
        <GridContainer nCol={1}>
            <SummaryCard expandOnHover={false} height="48px" hasCard={false} className="d-flex align-items-center">
                <h3 className="m-0 text-primary">Scheduler</h3>
            </SummaryCard>

            <SummaryCard expandOnHover={false} hasCard={true} className="p-4">
                <p className="text-muted">
                    Finds a slot for every pending request within faculty availability, without double booking anyone.
                    This is a preview: nothing is saved.
                </p>
                <form className="d-flex flex-wrap align-items-end gap-3" onSubmit={generate}>
                    <label>From
                        <input type="date" className="form-control" value={startDate} min={daysFromToday(1)}
                            onChange={e => setStartDate(e.target.value)} required />
                    </label>
                    <label>To
                        <input type="date" className="form-control" value={endDate} min={startDate}
                            onChange={e => setEndDate(e.target.value)} required />
                    </label>
                    <label>Goal
                        <select className="form-select" value={mode} onChange={e => setMode(e.target.value as ScheduleMode)}>
                            <option value="requested">Keep requested times</option>
                            <option value="earliest">Earliest slots, high priority first</option>
                        </select>
                    </label>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? "Generating..." : "Generate schedule"}
                    </button>
                </form>
                {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
            </SummaryCard>

            {result && (
                <SummaryCard expandOnHover={false} hasCard={true} className="p-4">
                    {total === 0 ? (
                        <p className="m-0 text-muted">No pending requests in this date range.</p>
                    ) : (
                        <>
                            <p className="fw-bold">
                                {result.proposals.length} of {total} requests scheduled, {moved} moved, {result.unscheduled.length} unscheduled
                            </p>
                            {!result.search_complete && (
                                <p className="small text-muted">Best arrangement found within the time limit.</p>
                            )}
                            <div className="table-responsive" style={{ maxHeight: "60vh" }}>
                                <table className="table table-hover align-middle">
                                    <thead>
                                        <tr>
                                            <th>Priority</th><th>Student</th><th>Faculty</th><th>Requested</th><th>Proposed</th><th>Why</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.unscheduled.map(u => (
                                            <tr key={u.appointment_id} className="table-danger">
                                                <td><span className={`badge text-bg-${PRIORITY_COLOR[u.priority]}`}>{u.priority}</span></td>
                                                <td>{u.student_name}</td>
                                                <td>{u.faculty_name}</td>
                                                <td>{slotLabel(u.requested_date, u.requested_time)}</td>
                                                <td>Unscheduled</td>
                                                <td className="small">{u.reason}</td>
                                            </tr>
                                        ))}
                                        {result.proposals.map(p => (
                                            <tr key={p.appointment_id}>
                                                <td><span className={`badge text-bg-${PRIORITY_COLOR[p.priority]}`}>{p.priority}</span></td>
                                                <td>{p.student_name}</td>
                                                <td>{p.faculty_name}</td>
                                                <td>{slotLabel(p.requested_date, p.requested_time)}</td>
                                                <td className="fw-bold">{slotLabel(p.date, p.time_start)}</td>
                                                <td className="small">{p.explanation}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </SummaryCard>
            )}
        </GridContainer>
    );
};
