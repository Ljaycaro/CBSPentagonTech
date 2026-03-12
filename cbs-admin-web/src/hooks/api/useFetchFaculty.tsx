import type { FacultyListDTO } from "../../dto/facultyDto";
import { useAjax } from "../useAjax";


export const useFetchFaculty = () => {
    const fetch = async () => {

        const facultyMembers = await useAjax().get('admin/faculty') as FacultyListDTO;
        facultyMembers.data.forEach(e => e.name = `${e.first_name} ${e.last_name}`);
        return facultyMembers;
    }

    const headers = [
        { key: 'name', label: 'NAME' },
        { key: 'department_abbrev', label: 'COLLEGE DEPARTMENT' }
    ];

    return {fetch, headers}
}