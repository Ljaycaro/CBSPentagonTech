import { Button } from "../buttons/Button";
import { SummaryCard } from "./SummaryCard";

import person from './../../assets/person.png';

export interface ProfileCardProp {
    name : string
    description : string

}

export const ProfileCard = (props : ProfileCardProp) => {
    return (
        <>
            <SummaryCard className="p-3">
                <img src={person} className="w-100"></img>
                <h6 className="m-0 mt-3 mb-2" style={{fontWeight: '700'}}>{props.name}</h6>
                <p  className="m-0" style={{fontWeight: '500', color: 'var(--primary-color)'}}>{props.description}</p>
                <div className="my-4"></div>
                <Button.Details>Check Details</Button.Details>
            </SummaryCard>
        </>
    );
}