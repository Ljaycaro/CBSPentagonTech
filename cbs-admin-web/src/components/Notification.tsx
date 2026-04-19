import { useState, type CSSProperties } from "react";
import { useNotifications } from "../hooks/useNotification";

// --- Types ---

export interface NotificationItem {
    id: string | number;
    title: string;
    description: string;
    icon: string;
    timestamp: string;
}

// --- Styles ---

const iconGearStyle: CSSProperties = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundImage: 'linear-gradient(0deg, #9E8FFF 0%, #EBCBFF 100%)',
    marginRight: '12px'
}

const panelStyle: CSSProperties = {
    position: 'absolute',
    width: '320px',
    maxHeight: '450px',
    backgroundColor: 'white',
    boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.1)',
    borderRadius: '12px',
    top: '60px',
    right: '0px',
    zIndex: 1050,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
}

// --- Components ---

export const NotificationIcon = () => {
    const [show, setShow] = useState(false);
    const { notifications } = useNotifications();

    return (
        <div className="position-relative d-flex align-items-center">
            {/* Bell Icon & Badge */}
            <div 
                className="p-2 cursor-pointer" 
                style={{ cursor: 'pointer' }}
                onClick={() => setShow(!show)}
            >
                <i className="bi bi-bell-fill" style={{ fontSize: '1.4rem', color: 'var(--primary-color)' }}></i>
                {notifications.length > 0 && (
                    <span 
                        className="position-absolute badge rounded-pill bg-danger"
                        style={{ 
                            top: '4px', 
                            right: '0px', 
                            fontSize: '0.65rem',
                            border: '2px solid white'
                        }}
                    >
                        {notifications.length}
                    </span>
                )}
            </div>

            {/* Click-away Overlay */}
            {show && (
                <div 
                    style={{ position: 'fixed', inset: 0, zIndex: 1040 }} 
                    onClick={() => setShow(false)} 
                />
            )}

            {/* Dropdown Panel */}
            {show && <NotificationPanel notifications={notifications} />}
        </div>
    );
}

const NotificationPanel = ({ notifications }: { notifications: NotificationItem[] }) => {
    return (
        <div style={panelStyle}>
            <div className="px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
                <span className="fw-bold text-primary">Notifications</span>
                <span className="badge bg-light text-primary border">{notifications.length} New</span>
            </div>

            <div style={{ overflowY: 'auto', flex: 1, backgroundColor: '#f8f9fa' }}>
                {notifications.length === 0 ? (
                    <div className="p-4 text-center text-muted">
                        <i className="bi bi-inbox d-block fs-2 mb-2"></i>
                        <small>No new notifications</small>
                    </div>
                ) : (
                    notifications.map((n) => (
                        <div 
                            key={n.id} 
                            className="d-flex p-3 border-bottom bg-white notification-item"
                            style={{ transition: 'background 0.2s' }}
                        >
                            <div style={iconGearStyle}>
                                <i className="bi bi-gear-fill text-white"></i>
                            </div>
                            <div style={{ overflow: 'hidden', flex: 1 }}>
                                <div className="d-flex justify-content-between align-items-start">
                                    <p className="m-0 fw-bold text-dark" style={{ fontSize: '0.85rem' }}>{n.title}</p>
                                    <small className="text-muted" style={{ fontSize: '0.7rem' }}>{n.timestamp}</small>
                                </div>
                                <p className="m-0 text-secondary text-truncate" style={{ fontSize: '0.75rem' }}>
                                    {n.description}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-2 border-top text-center bg-white">
                <button className="btn btn-link btn-sm text-decoration-none text-secondary">
                    Mark all as read
                </button>
            </div>
        </div>
    );
}