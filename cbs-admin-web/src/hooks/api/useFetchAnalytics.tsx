import { useRef, useState } from "react";
import type { AnalyticsDTO } from "../../dto/analyticsDto";
import { useAjax } from "../useAjax";

export const useFetchAnalytics = () => {
    const [data, setData] = useState<AnalyticsDTO | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const latestRequest = useRef(0);
    const ajax = useAjax();

    const fetch = async (startDate: string | null, endDate: string | null) => {
        const requestId = ++latestRequest.current;
        setLoading(true);

        const params: Record<string, string> = {};
        if (startDate) params.start_date = startDate;
        if (endDate) params.end_date = endDate;

        try {
            const response = await ajax.get("admin/dashboard/analytics", params);
            if (requestId !== latestRequest.current) return; // a newer date range was picked
            if (response.error) setError(response.error);
            else {
                setData(response as AnalyticsDTO);
                setError(null);
            }
        } catch (err) {
            console.error("Analytics Fetch Error:", err);
            if (requestId === latestRequest.current) setError("Could not load analytics.");
        }
        if (requestId === latestRequest.current) setLoading(false);
    };

    return { data, error, loading, fetch };
};
