import { useState, type CSSProperties } from "react";

const iconStyle : CSSProperties = {
    display: 'flex',
    justifyContent: 'center',   
    alignItems: 'center',
    minWidth: '48px',
    minHeight: '48px',
    borderRadius: '50%',
    backgroundImage: 'linear-gradient(0deg, #9E8FFF 0%, #EBCBFF 100%)'
}

export interface NotificationItem {
    id: number;
    title: string;
    description: string;
    icon: string;
    timestamp: string;
}

export interface NotificationsProp {
    notifications: NotificationItem[]
}

export const NotificationIcon = ({ notifications }: NotificationsProp) => {

    const [showNotifications, setShowNotifications] = useState(false);

    return (
        <>
            <div className='d-flex align-items-center justify-content-center' style={{width: '0 auto', height: '100%'}} onClick={()=>{setShowNotifications(!showNotifications)}}>
                <i className="bi bi-bell-fill" style={{fontSize: '1.5rem', color: 'var(--primary-color)'}}></i>
                <div className="d-flex justify-content-center align-items-center" style={{transform: 'translate(-8px, -8px)', borderRadius: '8px', width: '16px', height: '16px', backgroundColor : '#FF0000', color: 'var(--secondary-color)'}} >
                    <span style={{fontSize: '0.7rem'}} className='p-0 m-0'>{notifications.length}</span>
                </div>
            </div>
            {showNotifications && <div style={{width: '100vw', height: '100vh', position: 'absolute', top: '0px', left: '0px', backgroundColor: 'transparent'}} onClick={()=>{setShowNotifications(false)}}></div>}
            {showNotifications && <NotificationPanel notifications={notifications}/>}
        </>
    );
}

export const NotificationPanel = ({ notifications }: NotificationsProp) => {

    const notificationPanelStyle : CSSProperties = {
        position: 'absolute',
        width: '300px',
        height: '400px',
        backgroundColor: 'var(--secondary-color)',
        boxShadow: '0px 9px 40px 0px rgba(0, 0, 0, 0.05)',
        borderRadius: '12px',
        top: '80px',
        right: '20px',
    }

    return (
        <div className="d-flex flex-column justify-content-between" style={notificationPanelStyle}>
            <div className="w-100 px-3 d-flex align-items-center " style={{height: '48px', borderBottom: '0.25px solid lightgray'}}>
                <p className="m-0 text-primary" style={{fontWeight: '500'}}>Notification</p>
            </div>
            <div className="d-flex flex-column gap-3 px-3 py-2" style={{ flexGrow: '1', maxHeight: '304px', overflowY: 'scroll'}}>
                {
                    notifications?.map((notification, index) => (
                        <div className="d-flex flex-row" key={index} style={{height: '48px'}}>
                            {/* Render notification item */} 
                            <NotificationIconGear />
                            <div className="d-flex flex-column justify-content-center " style={{overflow: 'hidden'}}>
                                <p className="text-primary m-0" style={{fontWeight: '500', fontSize: '0.9rem'}}>{notification.title}</p>
                                <p className="text-secondary m-0 text-truncate" style={{fontWeight: '500', fontSize: '0.7rem'}}>{notification.description}</p>
                            </div>
                        </div>
                    ))
                }
            </div>
            <div className="w-100 px-3 d-flex align-items-center justify-content-center" style={{height: '48px', borderTop: '0.25px solid lightgray'}}>
                <p className="m-0 text-secondary" style={{fontWeight: '400', fontSize: '0.8rem'}}>See all notification</p>
            </div>
        </div>
    );
}

const NotificationIconGear = () => {
    return (
        <div className="me-3" style={iconStyle}>
            <i className="bi bi-gear-fill" style={{fontSize: '1.2rem', color: 'var(--secondary-color)'}}></i>
        </div>
    )
}