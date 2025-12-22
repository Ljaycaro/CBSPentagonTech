import { useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { SearchBar } from "../../../components/SearchBar";
import { RoundedTabs } from "../../../components/tabs/RoundedTabs";
import { FeedbackCard } from "../../../components/cards/FeedbackCard";
import type { daoStudentData } from "../../../api/dao/StudentData";

import profilePic from './../../../assets/person.png'

export const Feedbacks = () => {

    const tabs = [
        {
            key : 'today',
            label : 'Today'
        },
        {
            key : 'this_week',
            label : 'This Week'
        },
        {
            key : 'this_month',
            label : 'This Month'
        },
    ];

    const studentData : daoStudentData = {
        name: "Ethan Van Gamat",
        course: "Computer Science",
        year_level: "3rd"
    }

    const desc = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque sed sapien ex. Nulla est enim, pretium in dictum non, eleifend at risus. Suspendisse ullamcorper egestas magna et ultricies. Ut ultricies elit ut tempus lobortis. Nunc sit amet odio nec dolor hendrerit fringilla. Sed consequat ex vel libero malesuada, a interdum nisl viverra. Donec nec neque quam.';

    const [currentTab, setCurrentTab] = useState<string>(tabs[0].key);

    return (
        <>
            <GridContainer nCol={3}>
                <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '4']} className="d-flex align-items-center justify-content-between">
                    <h3 className="m-0 text-primary">Feedbacks</h3>
                    <RoundedTabs states={tabs} currentState={currentTab} setCurrentState={setCurrentTab}></RoundedTabs>
                </SummaryCard>

                <FeedbackCard profilePicUrl={profilePic} studentData={studentData} description={desc} status={'Done'} isFeedbackVisible={true} />
                <FeedbackCard profilePicUrl={profilePic} studentData={studentData} description={desc} status={'Done'} isFeedbackVisible={true} />
                <FeedbackCard profilePicUrl={profilePic} studentData={studentData} description={desc} status={'Done'} isFeedbackVisible={true} />
                <FeedbackCard profilePicUrl={profilePic} studentData={studentData} description={desc} status={'Done'} isFeedbackVisible={true} />
                <FeedbackCard profilePicUrl={profilePic} studentData={studentData} description={desc} status={'Done'} isFeedbackVisible={true} />
                <FeedbackCard profilePicUrl={profilePic} studentData={studentData} description={desc} status={'Done'} isFeedbackVisible={true} />
                
                
            </GridContainer>
        </>
    );
}