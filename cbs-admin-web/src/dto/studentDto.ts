export interface StudentDTO{
    course_abbrev : string
    course_name : string
    created_at : string
    department_abbrev : string
    department_name : string
    email : string
    first_name : string
    last_name : string
    name : string
    profile_photo_url : string
    school_id : string
    student_id : string
    user_id : string
    year_level : number

    onClick : Function
}

export interface StudentListDTO{
    data : StudentDTO[]
    limit : number
    page : number
    total : number
}