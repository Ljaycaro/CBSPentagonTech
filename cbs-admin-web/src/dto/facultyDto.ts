export interface FacultyDTO{
    created_at : string
    department_abbrev : string
    department_name : string
    email : string
    first_name : string
    last_name : string
    name : string
    profile_photo_url : string
    school_id : string
    faculty_id : string
    user_id : string
}

export interface FacultyListDTO{
    data : FacultyDTO[]
    limit : number
    page : number
    total : number
}