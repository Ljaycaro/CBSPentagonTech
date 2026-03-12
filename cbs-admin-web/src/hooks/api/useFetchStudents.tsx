// export interface StudentInterface {
//     name : string,
//     program : string,
//     yearLevel : string,
//     collegeDepartment : string
// }

import type { StudentListDTO } from "../../dto/studentDto";
import { useAjax } from "../useAjax";

export const useFetchStudents = () => {
    const fetch = async (page : number = 1) => {
        const students = await useAjax().get("admin/students", {"page" : page}) as StudentListDTO;
        students.data.forEach(e => e.name = `${e.first_name} ${e.last_name}`)
        console.log(students);
        return students;
    }

    const headers = [
        {
            key : 'name',
            label : 'NAME'
        },
        {
            key : 'course_abbrev',
            label : 'PROGRAM'
        },
        {
            key : 'year_level',
            label : 'YEAR LEVEL'
        },
        {
            key : 'department_abbrev',
            label : 'COLLEGE DEPARTMENT'
        }
    ];

    return {fetch, headers}
}