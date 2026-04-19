import { useContext, useEffect, useState } from "react";
import { SummaryCard } from "../../../../components/cards/SummaryCard";
import { GridContainer } from "../../../../components/grid/GridContainer";
import { useFetchFaculty } from "../../../../hooks/api/useFetchFaculty";
import facultyPictureFemale from "../../../../assets/faculty_pic.png";
import facultyPictureMale from "../../../../assets/person.png";
import type { FacultyInformationDTO } from "../../../../dto/facultyDto";
import { MainViewContext } from "../../Dashboard";
import Box from "@mui/material/Box";
import { BookingTable } from "../../../../components/table/Table";
import { useFetchBookings } from "../../../../hooks/api/useFetchBookings";
import CircularProgress from "@mui/material/CircularProgress";
import { Student } from "./Students";
import { useFetchStudents, type StudentOverviewResponse } from "../../../../hooks/api/useFetchStudents";
import type { StudentDTO } from "../../../../dto/studentDto";

export interface StudentProfileProps {
    student_id : string
}

export const StudentProfile = (props : StudentProfileProps) => {

        
    const {students, fetchStudent} = useFetchStudents();
    const {headers : bookingHeaders} = useFetchBookings();
    const [studentInformation, setStudentInformation] = useState<StudentOverviewResponse | null>(null);
    const mainViewContext = useContext(MainViewContext);

    useEffect( () => {
        const fetchData = async () => {
            
            const student = await fetchStudent(props.student_id);
            if(student) setStudentInformation(student);
        }

        fetchData();
    }, []);

    if(studentInformation === null) {
        return (
            <Box className="d-flex align-items-center justify-content-center" style={{height: '300px'}}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <>
            <GridContainer nCol={5}>
                <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-start">
                    <i className="bi bi-chevron-left me-2" style={{fontSize: '1.7rem'}} onClick={()=>{mainViewContext.setMainView(<Student/>)}}></i><h3 className="m-0 text-primary">Student Details</h3>
                </SummaryCard>

                <SummaryCard hasCard={true} colStartEnd={['1', '6']} expandOnHover={false} className="d-flex flex-row justify-content-between p-5">
                    <div className="d-flex flex-column" style={{width: '30%'}}>
                        <img src={(studentInformation?.attributes?.gender === 'Male' ? facultyPictureMale : facultyPictureFemale )} alt="Student Profile" style={{width: '100%', height: 'auto', borderRadius: '12px'}} />
                        <div className="w-100 d-flex flex-column align-items-center justify-content-center">
                            <h3 className="m-0 mt-2">{(studentInformation?.attributes?.gender === 'Male' ? 'Mr. ' : 'Ms. ')}{studentInformation?.student?.first_name} {studentInformation?.student?.last_name}</h3>
                            <p  className="m-0 text-center" style={{fontWeight: '500', color: 'var(--primary-color)'}}>{studentInformation?.student?.department_name}</p> 
                            
                        </div>
                    </div>
                    <div className="ps-2" style={{width: '70%'}}>
                        <div className="d-flex flex-column h-100 ">
                            <h4 className="m-0" >Personal Details</h4>
                            <hr className="m-0"/>

                            <div className="container p-4">
                                <div className="row">
                                    <div className="col-sm">
                                        <h6>ID Number</h6>
                                        <p>{studentInformation?.student?.school_id}</p>
                                    </div>
                                    
                                    <div className="col-sm">
                                        <h6>Department</h6>
                                        <p>{studentInformation?.student?.department_name}</p>
                                    </div>

                                    <div className="col-sm">
                                        <h6>Email</h6>
                                        <p>{studentInformation?.student?.email}</p>
                                    </div>
                                </div>
                                <div className="row">
                                    
                                    <div className="col-sm">
                                        <h6>Courses</h6>
                                        <p>{studentInformation?.student?.course_name}</p>
                                    </div>
                                    <div className="col-sm">
                                        <h6>Year Level</h6>
                                        <p>{studentInformation?.student?.year_level}</p>
                                    </div>
                                    <div className="col-sm">
                                    {/* Leave empty */}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="d-flex">
                                                       
                        </div>
                    </div>
                </SummaryCard>

  
            </GridContainer>
        </>
    );
}