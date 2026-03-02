export interface StudentInterface {
    name : string,
    program : string,
    yearLevel : string,
    collegeDepartment : string
}

export const useFetchStudents = () => {
    const fetch = async () => {
        const data = [
            { name: 'Ethan Van Q. Gamat', program: 'Computer Science', yearLevel: '3rd', collegeDepartment: 'CEAT Department' },
            { name: 'Jaesar Justin P. Malunes', program: 'Information Technology', yearLevel: '2nd', collegeDepartment: 'CEAT Department' },
            { name: 'Louis Jay Caro', program: 'Nursing', yearLevel: '3rd', collegeDepartment: 'CHS Department' },
            { name: 'Christian Gales', program: 'Hospitality Management', yearLevel: '3rd', collegeDepartment: 'BC Department' },
            { name: 'Jevin Soubiron', program: 'Accountancy', yearLevel: '4th', collegeDepartment: 'BC Department' },
            { name: 'Maria Angelica Dela Cruz', program: 'Business Administration', yearLevel: '2nd', collegeDepartment: 'BC Department' },
            { name: 'Rafael S. Mendoza', program: 'Psychology', yearLevel: '1st', collegeDepartment: 'CAS Department' },
            { name: 'Angela Marie Santos', program: 'Education', yearLevel: '2nd', collegeDepartment: 'COE Department' },
            { name: 'Mark Anthony Reyes', program: 'Civil Engineering', yearLevel: '4th', collegeDepartment: 'CEAT Department' },
            { name: 'Kimberly Joy Torres', program: 'Mechanical Engineering', yearLevel: '4th', collegeDepartment: 'CEAT Department' },
            { name: 'Jonathan Paul Rivera', program: 'Electrical Engineering', yearLevel: '3rd', collegeDepartment: 'CEAT Department' },
            { name: 'Nicole Faith Hernandez', program: 'Architecture', yearLevel: '5th', collegeDepartment: 'CEAT Department' },
            { name: 'Aaron Miguel Castillo', program: 'Agriculture', yearLevel: '2nd', collegeDepartment: 'CA Department' },
            { name: 'Chloe Mae Delos Santos', program: 'Medical Technology', yearLevel: '3rd', collegeDepartment: 'CHS Department' },
            { name: 'Vincent Dela Fuente', program: 'Pharmacy', yearLevel: '4th', collegeDepartment: 'CHS Department' },
            { name: 'Patricia Gomez', program: 'Social Work', yearLevel: '1st', collegeDepartment: 'CAS Department' },
            { name: 'Samuel Cruz', program: 'Political Science', yearLevel: '2nd', collegeDepartment: 'CAS Department' },
            { name: 'Teresa Lopez', program: 'Criminology', yearLevel: '3rd', collegeDepartment: 'CAS Department' },
            { name: 'Diego Ramos', program: 'Fine Arts', yearLevel: '1st', collegeDepartment: 'CAS Department' },
            { name: 'Gabrielle Santos', program: 'Biology', yearLevel: '2nd', collegeDepartment: 'CAS Department' },
            { name: 'Hannah Joy Perez', program: 'Chemistry', yearLevel: '3rd', collegeDepartment: 'CAS Department' },
            { name: 'Miguel Antonio Lao', program: 'Mathematics', yearLevel: '2nd', collegeDepartment: 'CAS Department' },
            { name: 'Sarah Lynn Bautista', program: 'Communication', yearLevel: '1st', collegeDepartment: 'CAS Department' },
            { name: 'Leo Sanchez', program: 'Physical Education', yearLevel: '2nd', collegeDepartment: 'COE Department' },
            { name: 'Isabella Marie Navarro', program: 'Information Systems', yearLevel: '3rd', collegeDepartment: 'BC Department' }
        ];     
                
        return data as StudentInterface[];
    }

    const headers = [
        {
            key : 'name',
            label : 'NAME'
        },
        {
            key : 'program',
            label : 'PROGRAM'
        },
        {
            key : 'yearLevel',
            label : 'YEAR LEVEL'
        },
        {
            key : 'collegeDepartment',
            label : 'COLLEGE DEPARTMENT'
        }
    ];

    return {fetch, headers}
}