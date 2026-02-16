export interface FacultyInterface {
    name : string,
    department : string,
    collegeDepartment : string
}

export const useFetchFaculty = () => {
    const fetch = async () => {
        const data = [
            { name: 'Dr. Amelia Ruiz', department: 'Computer Science', collegeDepartment: 'CEAT Department' },
            { name: 'Prof. Gabriel Santos', department: 'Civil Engineering', collegeDepartment: 'CEAT Department' },
            { name: 'Dr. Liza Ortega', department: 'Mechanical Engineering', collegeDepartment: 'CEAT Department' },
            { name: 'Prof. Ramon Delgado', department: 'Electrical Engineering', collegeDepartment: 'CEAT Department' },
            { name: 'Dr. Patricia Mendoza', department: 'Architecture', collegeDepartment: 'CEAT Department' },
            { name: 'Prof. Helena Cruz', department: 'Nursing', collegeDepartment: 'CHS Department' },
            { name: 'Dr. Mark Villar', department: 'Pharmacy', collegeDepartment: 'CHS Department' },
            { name: 'Prof. Karen Alvarez', department: 'Medical Technology', collegeDepartment: 'CHS Department' },
            { name: 'Dr. Josephine Reyes', department: 'Psychology', collegeDepartment: 'CAS Department' },
            { name: 'Prof. Miguel Fernandez', department: 'Political Science', collegeDepartment: 'CAS Department' },
            { name: 'Dr. Sofia Navarro', department: 'Biology', collegeDepartment: 'CAS Department' },
            { name: 'Prof. Daniel Lopez', department: 'Chemistry', collegeDepartment: 'CAS Department' },
            { name: 'Dr. Teresa Valdez', department: 'Mathematics', collegeDepartment: 'CAS Department' },
            { name: 'Prof. Aaron Mallari', department: 'Communication', collegeDepartment: 'CAS Department' },
            { name: 'Dr. Bianca Ramos', department: 'Fine Arts', collegeDepartment: 'CAS Department' },
            { name: 'Prof. Samuel Ortiz', department: 'Education', collegeDepartment: 'COE Department' },
            { name: 'Dr. Lorna Pascual', department: 'Physical Education', collegeDepartment: 'COE Department' },
            { name: 'Prof. Victor Lim', department: 'Accountancy', collegeDepartment: 'BC Department' },
            { name: 'Dr. Rachel Tan', department: 'Business Administration', collegeDepartment: 'BC Department' },
            { name: 'Prof. Oscar Villanueva', department: 'Hospitality Management', collegeDepartment: 'BC Department' },
            { name: 'Dr. Irene Santiago', department: 'Information Technology', collegeDepartment: 'CEAT Department' },
            { name: 'Prof. Carlo Bautista', department: 'Agriculture', collegeDepartment: 'CA Department' },
            { name: 'Dr. Melinda Garcia', department: 'Social Work', collegeDepartment: 'CAS Department' },
            { name: 'Prof. Edwin Reyes', department: 'Criminology', collegeDepartment: 'CAS Department' },
            { name: 'Dr. Angela Torres', department: 'Information Systems', collegeDepartment: 'BC Department' }
        ] as FacultyInterface[];      
        
        return data;
    }

    const headers = [
        { key: 'name', label: 'NAME' },
        { key: 'department', label: 'DEPARTMENT' },
        { key: 'collegeDepartment', label: 'COLLEGE DEPARTMENT' }
    ];

    return {fetch, headers}
}