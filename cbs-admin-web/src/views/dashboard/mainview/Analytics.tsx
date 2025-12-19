import { SummaryCard, SummaryCardIcon } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";

export const Analytics = () => {
    return (
        <>
            <GridContainer>
                <SummaryCard height="48px" hasCard={false} colStartEnd={['1', '5']} className="d-flex align-items-center">
                    <h3 className="m-0 text-primary">Analytics</h3>
                </SummaryCard>
                
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>
                <SummaryAnalyticCard title={"Total Students"} figure={4523} comment={"5%, Up from last month"} icon={<SummaryCardIcon.Person fontSize="2rem"/>}/>







            </GridContainer>
                    
            
        </>
    );
}

const SummaryAnalyticCard = ({title, figure, comment, icon} : {title : string, figure : number, comment : string, icon : React.ReactNode}) => {
    return (
        <>
            <SummaryCard height="160px" className="p-3 d-flex flex-column shadow">
                <div className="d-flex h-75 w-100">
                    <div className="d-flex w-100 flex-column">
                        <h6 className="m-0 text-primary">{title}</h6>
                        <h1 className="m-0">{figure}</h1>
                    </div>
                    <div className="d-flex justify-content-end w-25">
                        {icon}
                    </div>
                </div>
                <div className="d-flex h-25">
                    <p className="m-0">{comment}</p>
                </div>
            </SummaryCard>
        </>
    );
}