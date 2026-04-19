import { useContext, useEffect, useState } from "react";
import { SummaryCard } from "../../../../components/cards/SummaryCard";
import { GridContainer } from "../../../../components/grid/GridContainer";
import { useFetchFaculty } from "../../../../hooks/api/useFetchFaculty";
import facultyPictureFemale from "../../../../assets/faculty_pic.png";
import facultyPictureMale from "../../../../assets/person.png";
import type { FacultyInformationDTO } from "../../../../dto/facultyDto";
import { MainViewContext } from "../../Dashboard";
import { Faculty } from "./Faculty";
import Box from "@mui/material/Box";
import { BookingTable } from "../../../../components/table/Table";
import { useFetchBookings } from "../../../../hooks/api/useFetchBookings";
import CircularProgress from "@mui/material/CircularProgress";

export interface FacultyMemberProps {
    faculty_id : string
}

export const FacultyMember = (props : FacultyMemberProps) => {

        
    const {fetchFacultyById} = useFetchFaculty();
    const {headers : bookingHeaders} = useFetchBookings();
    const [facultyInformation, setFacultyInformation] = useState<FacultyInformationDTO | null>(null);
    const mainViewContext = useContext(MainViewContext);

    useEffect( () => {
        const fetchData = async () => {
            const faculty = await fetchFacultyById(props.faculty_id);
            console.log("Fetched Faculty Information:", faculty);
            setFacultyInformation(faculty);
        }

        fetchData();
    }, []);

    return (
        <>
            <GridContainer nCol={5}>
                <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-start">
                    <i className="bi bi-chevron-left me-2" style={{fontSize: '1.7rem'}} onClick={()=>{mainViewContext.setMainView(<Faculty/>)}}></i><h3 className="m-0 text-primary">Faculty Details</h3>
                </SummaryCard>

                <SummaryCard hasCard={true} colStartEnd={['1', '6']} expandOnHover={false} className="d-flex flex-row justify-content-between p-5">
                    <div className="d-flex flex-column" style={{width: '30%'}}>
                        <img src={(facultyInformation?.attributes.gender === 'Male' ? facultyPictureMale : facultyPictureFemale )} alt="Faculty Profile" style={{width: '100%', height: 'auto', borderRadius: '12px'}} />
                        <div className="w-100 d-flex flex-column align-items-center">
                            <h3 className="m-0 mt-2">{(facultyInformation?.attributes.gender === 'Male' ? 'Mr. ' : 'Ms. ')}{facultyInformation?.faculty.name}</h3> 
                            <p  className="m-0 text-center" style={{fontWeight: '500', color: 'var(--primary-color)'}}>{facultyInformation?.faculty.department_name}</p> 
                            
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
                                        <p>{facultyInformation?.faculty.school_id}</p>
                                    </div>
                                    <div className="col-sm">
                                        <h6>Gender</h6>
                                        <p>{facultyInformation?.attributes.gender}</p>
                                    </div>
                                    <div className="col-sm">
                                        <h6>Age</h6>
                                        <p>{facultyInformation?.attributes.age}</p>
                                    </div>
                                </div>
                                <div className="row">
                                    <div className="col-sm">
                                        <h6>Email</h6>
                                        <p>{facultyInformation?.faculty.email}</p>
                                    </div>
                                    <div className="col-sm">
                                        <h6>Contact Number</h6>
                                        <p>{facultyInformation?.attributes.contact_number}</p>
                                    </div>
                                    <div className="col-sm">
                                    {/* Leave empty */}
                                    </div>
                                </div>
                            </div>

                            
                            <div className="d-flex flex-row align-items-center justify-content-start">
                                <h4 className="m-0 me-5">Booking Details</h4>
                                <h6 className="m-0 me-2">
                                    Total Catered Students:
                                </h6>
                                <p className="m-0">{facultyInformation?.bookings.length}</p>
                            </div>
                            <hr className="m-0"/>
                            <div className="d-flex flex-column" style={{maxHeight: '320px'}}>
                                
                    
                                {facultyInformation == null ? (
                                    "Loading..."
                                ) : (
                                    <BookingTable className="mt-4" header={bookingHeaders} data={facultyInformation.bookings ?? []}/>
                                )}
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