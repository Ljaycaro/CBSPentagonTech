import { useContext } from 'react';
import { SearchBar } from '../../../components/SearchBar'
import { SidebarOpenContext } from '../Dashboard';

export const MainViewNavbar = () => {

    const sidebarOpenContext = useContext(SidebarOpenContext);

    return (
        <nav className="d-flex align-items-center justify-content-between gap-3 p-3 w-100" style={{backgroundColor: 'var(--secondary-color)'}}>
            <div className="d-flex align-items-center gap-3">
                <i className="bi bi-list" style={{fontSize: '1.5rem'}} onClick={()=>{sidebarOpenContext.setSidebarOpen(!sidebarOpenContext.sidebarOpen)}}></i>
                <SearchBar />
            </div>
            <div className="d-flex">

                <div className='d-flex justify-content-center align-items-center'>
                    <i className="bi bi-bell-fill" style={{fontSize: '1.5rem', color: 'var(--primary-color)'}}></i>
                    <div className="d-flex justify-content-center align-items-center" style={{transform: 'translate(-8px, -8px)', borderRadius: '8px', width: '16px', height: '16px', backgroundColor : '#FF0000', color: 'var(--secondary-color)'}} >
                        <span style={{fontSize: '0.7rem'}} className='p-0 m-0'>25</span>
                    </div>

                    {/** User Profile */}
                    <div className="d-flex align-items-center ms-4" style={{cursor: 'pointer'}}>
                        <img src="https://i.pravatar.cc/300" alt="User Avatar" style={{width: '40px', height: '40px', borderRadius: '50%'}} />
                        <div className="d-flex flex-column ms-2">
                            <span style={{fontWeight: '600'}}>John Doe</span>
                            <span style={{fontSize: '0.8rem', color: 'var(--muted-color)'}}>Admin</span>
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