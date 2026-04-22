import { useState } from "react";
import type { daoStudentData } from "../../api/dao/StudentData"
import { SummaryCard } from "./SummaryCard"
import { StatusBadge } from "../../views/components/Badge";

export interface FeedbackCardProp {
    studentData : daoStudentData,
    description : string,
    status : string,
    isFeedbackVisible : boolean,
    profilePicUrl : string | null
    feedbackCreatedDate?: string | Date; // ISO string
    appointmentDate?: string | Date; // ISO string
}

export const FeedbackCard = (props : FeedbackCardProp) => {
    const [feedbackVisible, setFeedbackVisible] = useState(props.isFeedbackVisible);
    const accent = '#2E5589';

    return (
        <>
            <SummaryCard className="p-4 shadow thin-outline">
                <div className="d-flex flex-row">
                    <div className="d-flex" style={{width: '72px', height: '72px', borderRadius: '12px', backgroundColor: accent}}>
                        <img className="" src={props.profilePicUrl ?? ''} alt="" style={{}}/>
                    </div>
                    <div className="d-flex w-100 flex-column px-2">
                        <h6 className="m-0" style={{fontWeight: '700'}}>{props.studentData.name}</h6>
                        <p className="m-0" style={{color: 'var(--text-color-primary)'}}><em>{props.studentData.course} - {props.studentData.year_level} Year</em></p>
                        {/* <p className="m-0">{props.status}</p> */}
                        <div className="w-25">
                            <StatusBadge level={props.status} text={props.status}/>
                        </div>
                    </div>
                    
                </div>
                <div className="p-2 mt-4" style={{border: `1px solid ${accent}`, borderRadius: '12px'}}>
                    {props.description}
                </div>
                <div className="d-flex mt-3 justify-content-between">
                    <h6 className="m-0" style={{color: 'var(--text-color-primary)'}}><em><b>Feedback Visibility</b></em></h6>
                    <i className={`bi bi-${feedbackVisible ? 'check' : 'dash'}-square`} onClick={()=>{setFeedbackVisible(!feedbackVisible)}}></i>
                </div>
                <div>
                    <p className="m-0" style={{color: 'var(--text-color-primary)'}}><em><b>Feedback Date:</b> {new Date(props.feedbackCreatedDate ?? '').toUTCString().substring(0, 16)}</em></p>
                    <p className="m-0" style={{color: 'var(--text-color-primary)'}}><em><b>Appointment Date:</b> {new Date(props.appointmentDate ?? '').toUTCString().substring(0, 16)}</em></p>
                </div>
            </SummaryCard>
        </>
    )
}