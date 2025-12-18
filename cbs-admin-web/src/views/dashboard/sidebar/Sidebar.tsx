import { useContext } from "react";
import { SidebarNavGroup } from './SidebarNavGroup'
import { SidebarNavItem } from './SidebarNavItem'

import stylesheet from './Sidebar.module.css'
import { SidebarOpenContext } from "../Dashboard";

export const Sidebar = () => {

    const sidebarOpenContext = useContext(SidebarOpenContext);    

    return (
        <div className={`${stylesheet.sidebar} ${sidebarOpenContext.sidebarOpen ? '' : stylesheet['hide-sidebar']} d-flex pt-2 flex-column`} >
            {/** Title System */}
            <div className="d-flex mb-4 px-4">
                <h5 className="m-0" style={{fontWeight: '700'}} ><span style={{color: 'var(--primary-color)'}}>Consultation</span><br/><span style={{color: 'var(--black-color)'}}>Booking System</span></h5>
            </div>
            
            {/** Navigation Buttons */}
            <div className="w-100 h-100" style={{borderRight: '0.5px solid lightgray'}}>
                <SidebarNavGroup>
                    <SidebarNavItem isActive={true} name="Dashboard" icon={<i className="bi bi-speedometer2"></i>} to="/user/dashboard" />
                    <SidebarNavItem name="Faculty" icon={<i className="bi bi-person-workspace"></i>}to="/user/appointments" />
                    <SidebarNavItem name="Students" icon={<i className="bi bi-people"></i>} to="/user/clients" />
                    <SidebarNavItem name="Feedabacks" icon={<i className="bi bi-people"></i>} to="/user/clients" />
                    <SidebarNavItem name="Bookings" icon={<i className="bi bi-people"></i>} to="/user/clients" />
                </SidebarNavGroup>
                <hr/>
                <SidebarNavGroup name="pages">
                    <SidebarNavItem name="Calendar" icon={<i className="bi bi-speedometer2"></i>} to="/user/dashboard" />
                    <SidebarNavItem name="To-Do" icon={<i className="bi bi-person-workspace"></i>}to="/user/appointments" />
                    <SidebarNavItem name="Contact" icon={<i className="bi bi-people"></i>} to="/user/clients" />
                    <SidebarNavItem name="Reports" icon={<i className="bi bi-people"></i>} to="/user/clients" />
                </SidebarNavGroup>
                <hr/>
                <SidebarNavGroup>
                    <SidebarNavItem name="Roles & Permissions" icon={<i className="bi bi-person-workspace"></i>}to="/user/appointments" />
                    <SidebarNavItem name="Logout" icon={<i className="bi bi-people"></i>} to="/user/clients" />
                </SidebarNavGroup>
            </div>
        </div>
    );
}