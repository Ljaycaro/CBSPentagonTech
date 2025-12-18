import { useContext } from "react";
import { MainViewContext } from "../Dashboard";
import { MainViewNavbar } from "./MainViewNavbar";

export const MainView = () => {
    
    const mainViewContext = useContext(MainViewContext)

    return (
        <div className="w-100" style={{backgroundColor: 'var(--dashboard-bg-color)'}}>
            <MainViewNavbar />

            {!mainViewContext.mainView ? mainViewContext.mainView : <div>No View Selected</div>}
        </div>
    );
}
