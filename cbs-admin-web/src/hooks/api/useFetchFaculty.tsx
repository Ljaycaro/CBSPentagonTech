import { useState, useCallback, useRef } from 'react';
import { useAjax } from '../useAjax';
import type { FacultyListDTO, FacultyDTO } from '../../dto/facultyDto';

export const useFetchFaculty = () => {
    const [facultyMembers, setFacultyMembers] = useState<FacultyDTO[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [lastPage, setLastPage] = useState(0);
    const [total, setTotal] = useState(0);

    const isFetching = useRef(false);
    const ajax = useAjax();

    const fetch = useCallback(async (targetPage: number = 1) => {
        // Prevent duplicate fetches or fetching past the end
        if (isFetching.current || (!hasMore && targetPage !== 1)) return [];

        isFetching.current = true;
        setLoading(true);

        try {
            const limit = 15;
            const response = await ajax.get("admin/faculty", {
                "page": targetPage,
                "limit": limit
            }) as FacultyListDTO;

            // Map full name for display
            const newItems = response.data.map(f => ({
                ...f,
                name: `${f.first_name} ${f.last_name}`
            }));

            setFacultyMembers(prev => {
                // If reset to page 1, replace data; otherwise append unique items
                if (targetPage === 1) return newItems;
                const existingIds = new Set(prev.map(f => f.faculty_id));
                const uniqueNew = newItems.filter(item => !existingIds.has(item.faculty_id));
                return [...prev, ...uniqueNew];
            });

            setLastPage(targetPage);
            setTotal(response.total);
            
            // Check if we've reached the end
            const moreAvailable = newItems.length === limit;
            setHasMore(moreAvailable);

            return newItems;
        } catch (err) {
            console.error("Faculty Fetch Error:", err);
            return [];
        } finally {
            setLoading(false);
            isFetching.current = false;
        }
    }, [ajax, hasMore]);

    const headers = [
        { key: 'name', label: 'NAME' },
        { key: 'department_abbrev', label: 'COLLEGE DEPARTMENT' }
    ];

    return { 
        fetch, 
        facultyMembers, 
        total, 
        loading, 
        hasMore, 
        lastPage, 
        headers 
    };
};