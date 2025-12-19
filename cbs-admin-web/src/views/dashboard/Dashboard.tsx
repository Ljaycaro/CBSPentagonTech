import { useOutletContext } from "react-router-dom";
import { Sidebar } from "./sidebar/Sidebar";
import { MainView } from "./mainview/MainView";
import React, { createContext, useState } from "react";
import { Analytics } from "./mainview/Analytics";



export const MainViewContext = createContext<any>({});
export const SidebarOpenContext = createContext<any>({});

export const Dashboard = () => {

    const [mainView, setMainViewState] = useState<React.ReactNode>(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const setMainView = (node : React.ReactNode) => {
        if(node == mainView) return;

        setMainViewState(node);
    }
    
    const userContext = useOutletContext<{ user: { name: string } }>();
    
    return (
        <MainViewContext.Provider value={{mainView, setMainView}}>
            <SidebarOpenContext.Provider value={{sidebarOpen, setSidebarOpen}}>
                <div className="d-flex flex-row w-100" style={{width: '100vw'}}>
                    <Sidebar />
                    <MainView />
                </div>
            </SidebarOpenContext.Provider>
        </MainViewContext.Provider>
    );
}