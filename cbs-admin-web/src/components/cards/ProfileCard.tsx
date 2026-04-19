import { Button } from "../buttons/Button";
import { SummaryCard } from "./SummaryCard";

import person from './../../assets/person.png';
import { MainViewContext } from "../../views/dashboard/Dashboard";
import { useContext } from "react";
import { FacultyMember } from "../../views/dashboard/mainview/faculty/FacultyMember";
import { StudentProfile } from "../../views/dashboard/mainview/student/StudentProfile";

export interface ProfileCardProp {
    name : string
    description : string
    faculty_id? : string
    student_id? : string
}

export const ProfileCard = (props : ProfileCardProp) => {

    const mainViewContext = useContext(MainViewContext);

    return (
        <>
            <SummaryCard className="p-3">
                <img src={person} className="w-100"></img>
                <h6 className="m-0 mt-3 mb-2" style={{fontWeight: '700'}}>{props.name}</h6>
                <p  className="m-0" style={{fontWeight: '500', color: 'var(--primary-color)'}}>{props.description}</p>
                <div className="my-4"></div>
                <Button.Details onClick={()=>{if(!!props.faculty_id) mainViewContext.setMainView(<FacultyMember faculty_id={props.faculty_id}/>); if(!!props.student_id) mainViewContext.setMainView(<StudentProfile student_id={props.student_id}/>)}}>Check Details</Button.Details>
            </SummaryCard>
        </>
    );
}