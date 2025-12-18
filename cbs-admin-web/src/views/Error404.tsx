import type { CSSProperties } from 'react';
import backgroundImage from './../assets/background.png';
import error404img from './../assets/error_404.png';
import { useNavigate } from 'react-router-dom';

const backgroundStyle : CSSProperties = {
        width: '100vw',
        height: '100vh',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundImage: `url(${backgroundImage})`,
    }

    const panelStyle : CSSProperties = {
        width: '530px',
        height: '630px',
        backgroundColor: 'rgba(255, 255, 255, 1)',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    }

export const Error404 = () => {

    const nav = useNavigate();

    return (
        <>
            <div className="d-flex justify-content-center align-items-center" style={backgroundStyle}>
                <div className="d-flex flex-column justify-content-center align-items-center" style={panelStyle}>
                    
                    <div className='w-75 d-flex flex-column align-items-center'>
                        <img className="w-100 mb-4" src={error404img} alt="Error 404, Page can't be found"/>
                        <h3 className='my-4'>Looks like you are lost...</h3>
                        <button type="submit" className="btn w-100 mt-3" onClick={()=>{nav(-1)}} style={{backgroundColor: 'var(--primary-color)', fontWeight: 600, color: 'var(--secondary-color)', minHeight: '48px'}}>Return to previous page</button>
                    
                    </div>
                </div>
            </div>
        </>
    );
}