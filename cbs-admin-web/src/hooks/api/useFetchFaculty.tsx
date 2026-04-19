import { useState, useCallback, useRef } from 'react';
import { useAjax } from '../useAjax';
import type { FacultyListDTO, FacultyDTO, FacultyInformationDTO } from '../../dto/facultyDto';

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

    const fetchFacultyById = useCallback(async (facultyId: string) => {
        try {
            const response = await ajax.get(`admin/faculty/${facultyId}/overview`) as FacultyInformationDTO;
            response.faculty.name = `${response.faculty.first_name} ${response.faculty.last_name}`;

            response.bookings.forEach(booking => {
                booking.date_time_locale = new Date(booking.date).toLocaleDateString();
                booking.faculty_name = response.faculty.name;
                booking.student_name = `${booking.student_first_name}, ${booking.student_last_name}`;
            });
            return response;
        } catch (err) {
            console.error(`Error fetching faculty with ID ${facultyId}:`, err);
            return null;
        }
    }, [ajax]);

    const headers = [
        { key: 'name', label: 'NAME' },
        { key: 'department_abbrev', label: 'COLLEGE DEPARTMENT' }
    ];

    return { 
        fetch, 
        fetchFacultyById,
        facultyMembers, 
        total, 
        loading, 
        hasMore, 
        lastPage, 
        headers 
    };
};