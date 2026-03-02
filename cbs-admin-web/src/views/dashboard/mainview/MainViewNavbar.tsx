import { useContext, useEffect, useState } from 'react';
import { SearchBar } from '../../../components/SearchBar'
import { SidebarOpenContext } from '../Dashboard';
import { NotificationIcon, NotificationPanel, type NotificationItem } from '../../../components/Notification';


const notifs : NotificationItem[] = [
    {id: 1, title: 'New User Registered', description: 'A new user has registered on the platform.', icon: 'bi bi-person-plus', timestamp: '2024-10-01T10:00:00Z'},
    {id: 2, title: 'Server Downtime', description: 'The server will be down for maintenance at midnight.', icon: 'bi bi-server', timestamp: '2024-10-01T12:00:00Z'},
    {id: 3, title: 'Password Changed', description: 'Your password was changed successfully.', icon: 'bi bi-lock', timestamp: '2024-10-01T14:00:00Z'},
    {id: 5, title: 'New User Registered', description: 'A new user has registered on the platform.', icon: 'bi bi-person-plus', timestamp: '2024-10-01T10:00:00Z'},
    {id: 6, title: 'Server Downtime', description: 'The server will be down for maintenance at midnight.', icon: 'bi bi-server', timestamp: '2024-10-01T12:00:00Z'}
];

export const MainViewNavbar = () => {

    const sidebarOpenContext = useContext(SidebarOpenContext);
    const [isBurgerHovered, setBurgerHovered] = useState(false);
    const [username, setUsername] = useState<string>();

    const defaultStyle = {border: '0.25px solid lightgray', borderRadius: '12px'};
    const hoverStyle = {backgroundColor: 'var(--light-gray-color)'};

    useEffect( () => {

        try {          
            const userObject = JSON.parse(sessionStorage.getItem("auth_user") ?? 'null');
            console.log("User Object from sessionStorage:", userObject);
            setUsername(userObject.username);
        } catch (e) {
            setUsername("");
        }

    }, []);

    return (
        <nav className="d-flex align-items-center justify-content-between gap-3 p-3 w-100" style={{zIndex: '9999', backgroundColor: 'var(--secondary-color)', maxHeight: '80px', height: '80px', position: 'fixed'}}>
            <div className="d-flex align-items-center gap-3 px-2 " onMouseEnter={()=>{setBurgerHovered(true)}} onMouseLeave={()=>{setBurgerHovered(false)}}  onClick={()=>{sidebarOpenContext.setSidebarOpen(!sidebarOpenContext.sidebarOpen)}} style={isBurgerHovered ? {...defaultStyle, ...hoverStyle} : defaultStyle}>
                <i className="bi bi-list" style={{fontSize: '1.5rem'}} ></i>
            </div>
             {/* <SearchBar /> */}
            
            <div className="d-flex">

                <div className='d-flex justify-content-center align-items-center px-3' style={{border: '0.25px solid lightgray', borderRadius: '12px', position: 'fixed', top: '0.75rem', right: '20px'}}>
                    {/* Notification Icon */}
                    <NotificationIcon notifications={notifs}/>
                    {/* <div className="h-100" style={{}}></div> */}
                    {/** User Profile */}
                    <div className="d-flex align-items-center my-1" style={{cursor: 'pointer', borderLeft: '0.25px solid lightgray'}}>
                        <img className="rounded-circle mx-2" src="https://i.pravatar.cc/300" alt="User Avatar" style={{width: '36px', height: '36px', borderRadius: '50%'}} />
                        <div className="d-flex flex-column ms-2">
                            <span className="text-primary" style={{fontWeight: '600'}}>{username}</span>
                            <span className="text-primary" style={{fontSize: '0.8rem', color: 'var(--muted-color)'}}>Admin</span>
                        </div>
                        <div className='d-flex justify-content-center align-items-center mx-3' style={{border: '0.25px solid gray', borderRadius: '8px', width: '16px', height: '16px'}}>
                            <i style={{fontSize: '0.7rem', fontWeight: '600'}} className="bi bi-chevron-down"></i>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}