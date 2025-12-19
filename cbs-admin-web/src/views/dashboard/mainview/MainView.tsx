import { useContext } from "react";
import { MainViewContext } from "../Dashboard";
import { MainViewNavbar } from "./MainViewNavbar";

export const MainView = () => {
    
    const mainViewContext = useContext(MainViewContext)

    return (
        <div className="d-flex flex-column w-100 overflow-y-scroll overflow-x-hidden" style={{backgroundColor: 'var(--dashboard-bg-color)', height: '100vh'}}>
            <MainViewNavbar />
            {/* 
                The height of the navbar is in 80px
            */}
            {/* 
                This div is important for navbar offset for the mainViewContext
                If this is removed, the mainViewContext will be under the navbar
            */}
            <div style={{paddingTop: '80px'}}></div>
            {mainViewContext.mainView ? mainViewContext.mainView : <div>No View Selected</div>}
            {mainViewContext.mainView ? mainViewContext.mainView : <div>No View Selected</div>}
            {mainViewContext.mainView ? mainViewContext.mainView : <div>No View Selected</div>}
        </div>
    );
}
