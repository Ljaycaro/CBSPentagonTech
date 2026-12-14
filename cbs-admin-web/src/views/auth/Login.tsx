import type { CSSProperties } from "react"
import backgroundImage from './../../assets/background.png';
import { Form, FormField, FormLoginAccount } from "../../components/forms/Form";
export const Login = () => {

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

    return (
        <>
            <div className="d-flex justify-content-center align-items-center" style={backgroundStyle}>
                <div className="d-flex flex-column justify-content-center align-items-center" style={panelStyle}>
                    <div className="d-flex flex-column align-items-center justify-content-around">
                        <h2 className="m-0 mb-3" style={{color: '#000000'}}>Login to Account</h2>
                        <p className="m-0 my-3">Please enter your email and password to continue</p>
                    </div>
                    <div className="d-flex justify-content-center w-100 px-5">
                        <FormLoginAccount />
                    </div>
                </div>
            </div>
        </>
    );
}