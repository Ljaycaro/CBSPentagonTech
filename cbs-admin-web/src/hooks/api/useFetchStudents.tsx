import { useState, useCallback, useRef } from 'react';
import { useAjax } from '../useAjax';
import type { StudentListDTO, StudentDTO } from '../../dto/studentDto';

export const useFetchStudents = () => {
    const [students, setStudents] = useState<StudentDTO[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [lastPage, setLastPage] = useState(0);
    
    const isFetching = useRef(false);
    const ajax = useAjax();

    const fetch = useCallback(async (targetPage: number = 1) => {
        if (isFetching.current || (!hasMore && targetPage !== 1)) return [];

        isFetching.current = true;
        setLoading(true);

        try {
            const limit = 15;
            const response = await ajax.get("admin/students", {
                "page": targetPage,
                "limit": limit
            }) as StudentListDTO;

            const newItems = response.data.map(s => ({
                ...s,
                name: `${s.first_name} ${s.last_name}`
            }));

            setStudents(prev => {
                if (targetPage === 1) return newItems;
                const existingIds = new Set(prev.map(s => s.student_id));
                const uniqueNew = newItems.filter(item => !existingIds.has(item.student_id));
                return [...prev, ...uniqueNew];
            });

            setLastPage(targetPage);
            const moreAvailable = newItems.length === limit;
            setHasMore(moreAvailable);
            
            return newItems; // Return items so the component can check visibility
        } catch (err) {
            console.error(err);
            return [];
        } finally {
            setLoading(false);
            isFetching.current = false;
        }
    }, [ajax, hasMore]);

    return { fetch, students, loading, hasMore, lastPage, headers: [
        { key: 'name', label: 'NAME' },
        { key: 'course_abbrev', label: 'PROGRAM' },
        { key: 'year_level', label: 'YEAR LEVEL' },
        { key: 'department_abbrev', label: 'COLLEGE DEPARTMENT' }
    ]};
};