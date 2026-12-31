import { useContext, useEffect, useState } from "react";
import { SidebarNavGroup } from './SidebarNavGroup'
import { SidebarNavItem } from './SidebarNavItem'

import stylesheet from './Sidebar.module.css'
import { MainViewContext, SidebarOpenContext } from "../Dashboard";
import { Analytics } from "../mainview/Analytics";
import { Faculty } from "../mainview/faculty/Faculty";
import pentagon from "./../../../assets/pentagon.png";
import { Student } from "../mainview/student/Students";
import { Feedbacks } from "../mainview/Feedbacks";
import { Bookings } from "../mainview/Bookings";
import { Scheduler } from "../mainview/Scheduler";
import { Calendar } from "../mainview/Calendar";
import { useAuth } from "../../../hooks/auth";

import sandiganLogo from "./../../../assets/sandigan_logo.png";
import sandiganName from "./../../../assets/sandigan_name.png";

export const Sidebar = () => {

    const sidebarOpenContext = useContext(SidebarOpenContext);    
    const mainViewContext = useContext(MainViewContext);

    const [activeNavItem, setActiveNavItem] = useState<string>("");

    const {logout} = useAuth();

    return (
        <div className={`${stylesheet.sidebar} ${sidebarOpenContext.sidebarOpen ? '' : stylesheet['hide-sidebar']} d-flex pt-2 flex-column`} >
            {/** Title System */}
            <div className="d-flex px-4 align-items-center" style={{height: '80px'}}>
                {/* <h5 className={`m-0 ${stylesheet.title} ${sidebarOpenContext.sidebarOpen ? '' : stylesheet['hide-title']}`} style={{fontWeight: '700', position: 'absolute'}} ><span style={{color: 'var(--primary-color)'}}>Consultation</span><br/><span style={{color: 'var(--black-color)'}}>Booking System</span></h5> 
                <h5 className={`m-0 ${stylesheet.title} ${sidebarOpenContext.sidebarOpen ? stylesheet['hide-title'] : ''}`} style={{fontWeight: '700', position: 'absolute'}} ><span style={{color: 'var(--primary-color)'}}>C</span><span style={{color: 'var(--black-color)'}}>BS</span></h5> */}
            

                <img className={`m-0 ${stylesheet.title} ${sidebarOpenContext.sidebarOpen ? stylesheet['hide-title'] : '' }`} src={sandiganLogo} height="50px" alt="Sandigan Logo" />
                <img className={`m-0 ${stylesheet.title} ${sidebarOpenContext.sidebarOpen ? '' : stylesheet['hide-title'] }`} src={sandiganName} height="40px" alt="Sandigan Name" />

                
                

            </div>
            
            {/** Navigation Buttons */}
            <div className="d-flex flex-column w-100 h-100" style={{borderRight: '0.5px solid lightgray'}}>
                <SidebarNavGroup>
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Analytics />); setActiveNavItem("analytics")}} name="Analytics" icon={<i className="bi bi-speedometer2"></i>} id="analytics" />
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Faculty />); setActiveNavItem("faculty")}} name="Faculty" icon={<i className="bi bi-person-workspace"></i>} id="faculty" />
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Student />); setActiveNavItem("students")}} name="Students" icon={<i className="bi bi-people"></i>} id="students" />
                </SidebarNavGroup>
                <hr/>
                <SidebarNavGroup name="pages">
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Calendar />); setActiveNavItem("calendar")}} name="Calendar" icon={<i className="bi bi-calendar-week"></i>} id="calendar" />
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Feedbacks />); setActiveNavItem("feedbacks")}} name="Feedbacks" icon={<i className="bi bi-chat-square-text"></i>} id="feedbacks" />
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Bookings />); setActiveNavItem("bookings")}} name="Bookings" icon={<i className="bi bi-list-check"></i>} id="bookings" />
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Scheduler />); setActiveNavItem("scheduler")}} name="Scheduler" icon={<i className="bi bi-magic"></i>} id="scheduler" />
                
                    {/* <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Faculty />); setActiveNavItem("faculty")}} name="To-Do" icon={<i className="bi bi-person-workspace"></i>} id="todo" />
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Faculty />); setActiveNavItem("faculty")}} name="Contact" icon={<i className="bi bi-people"></i>} id="contact" />
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Faculty />); setActiveNavItem("faculty")}} name="Reports" icon={<i className="bi bi-people"></i>} id="reports" /> */}
                </SidebarNavGroup>
                <hr/>
                <SidebarNavGroup>
                    {/* <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{mainViewContext.setMainView(<Faculty />); setActiveNavItem("faculty")}} name="Roles & Permissions" icon={<i className="bi bi-person-workspace"></i>} id="roles-permissions" /> */}
                    <SidebarNavItem activeItemId={activeNavItem} onClick={()=>{logout()}} name="Logout" icon={<i className="bi bi-box-arrow-right"></i>} id="logout" />
                </SidebarNavGroup>
                
                
                {/* Footer */}
                <div className={"d-flex w-100 h-100 align-items-start justify-content-end flex-column pe-2 "} style={{flexGrow: '1'}}>
                    <h6 className={"ps-2 text-nowrap transition " + (!sidebarOpenContext.sidebarOpen ? 'transparent' : '')}>© 2025 Pentagon Technologies. </h6>
                    <p  className={"ps-2 text-nowrap transition " + (!sidebarOpenContext.sidebarOpen ? 'transparent' : '')}>All rights reserved.</p>

                    <img className={"transition " + (sidebarOpenContext.sidebarOpen ? 'transparent' : '')} style={{position: 'absolute'}} width="76px" src={pentagon} alt="P logo" />
                </div>

            </div>

            
        </div>
    );
}