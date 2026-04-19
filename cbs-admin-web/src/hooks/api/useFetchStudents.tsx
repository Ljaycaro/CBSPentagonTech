import { useState, useCallback, useRef } from 'react';
import { useAjax } from '../useAjax';
import type { StudentListDTO, StudentDTO } from '../../dto/studentDto';

export interface StudentProfile {
  student_id: string;
  user_id: string;
  school_id: string;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  profile_photo_url: string | null;
  year_level: number;
  course_id: string;
  course_name: string;
  course_abbrev: string;
  department_id: string;
  department_name: string;
  department_abbrev: string;
}

export interface StudentAttributes {
  // Common attributes based on your previous examples
  gender?: string;
  age?: string;
  contact_number?: string;
  address?: string;
  // This allows for any dynamic keys returned from tb_user_attribute
  [key: string]: string | undefined;
}

export interface StudentAppointment {
  appointment_id: string;
  date: string;       // Usually YYYY-MM-DD
  time_start: string; // HH:mm:ss
  time_end: string;   // HH:mm:ss
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'completed' | 'finished';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  topic: string;
  faculty_first_name: string;
  faculty_last_name: string;
  // Helpful derived field for UI
  faculty_full_name?: string; 
}

// --- Main Response Interface ---

export interface StudentOverviewResponse {
  student: StudentProfile;
  attributes: StudentAttributes;
  bookings: StudentAppointment[];
}

export const useFetchStudents = () => {
    const [students, setStudents] = useState<StudentDTO[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [lastPage, setLastPage] = useState(0);
    
    const isFetching = useRef(false);
    const ajax = useAjax();

    const fetch = useCallback(async (targetPage: number = 1) => {
        // We allow fetching if targetPage is 1 (reset) even if hasMore is false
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
            
            return newItems; 
        } catch (err) {
            console.error(err);
            return [];
        } finally {
            setLoading(false);
            isFetching.current = false;
        }
    }, [ajax, hasMore]);

    /**
     * Fetches every single record by looping through pages
     */
    const fetchAll = useCallback(async () => {
        let currentPage = 1;
        let allFetchedItems: StudentDTO[] = [];
        let continueFetching = true;

        setLoading(true);

        while (continueFetching) {
            // We call the API directly here or use the fetch logic 
            // but we bypass the 'isFetching' ref check to allow the loop
            const limit = 100; // Use a larger limit for fetchAll to reduce requests
            try {
                const response = await ajax.get("admin/students", {
                    "page": currentPage,
                    "limit": limit
                }) as StudentListDTO;

                const newItems = response.data.map(s => ({
                    ...s,
                    name: `${s.first_name} ${s.last_name}`
                }));

                allFetchedItems = [...allFetchedItems, ...newItems];

                if (newItems.length < limit) {
                    continueFetching = false;
                } else {
                    currentPage++;
                }
            } catch (err) {
                console.error("Error in fetchAll:", err);
                continueFetching = false;
            }
        }

        setStudents(allFetchedItems);
        setHasMore(false);
        setLastPage(currentPage);
        setLoading(false);
        return allFetchedItems;
    }, [ajax]);

    const fetchStudent = async (studentId: string) => {
        try{
            const student = await ajax.get(`admin/students/${studentId}/overview`) as StudentOverviewResponse;
            return student;
        }catch(err) {
            console.error(`Error fetching student with ID ${studentId}:`, err);
            return null;
        }
    }

    return { 
        fetch, 
        fetchAll, // Exported new function
        fetchStudent, // Exported new function
        students, 
        loading, 
        hasMore, 
        lastPage, 
        headers: [
            { key: 'name', label: 'NAME' },
            { key: 'course_abbrev', label: 'PROGRAM' },
            { key: 'year_level', label: 'YEAR LEVEL' },
            { key: 'department_abbrev', label: 'COLLEGE DEPARTMENT' }
        ]
    };
};