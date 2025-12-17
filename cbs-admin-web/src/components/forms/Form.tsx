import type { CSSProperties } from "react";
import { useAjax } from "../../hooks/useAjax";
import { eitherFrom } from "../../util/logicTypes";

export interface FormProps {
    method : 'GET' | 'POST' | 'PUT' | 'DELETE';
    action : string;
    children : React.ReactNode;
    submitButtonText? : string;
    className? : string;
    style? : CSSProperties;
    hasCreateAccountLink? : boolean;
}

export const Form = (prop : FormProps) => {

    const ajax = useAjax(prop.method, prop.action);

    return (
        <div className={`${prop.className} d-flex w-100 flex-column`} style={prop.style}>
            {prop.children}
            <FormSubmit text={prop.submitButtonText || "Ok"} onSubmit={()=>{}}/>
                {prop.hasCreateAccountLink ? <FormCreateAnAccount /> : null}
        </div>
    );
}

export interface FormFieldProp {
    label : string;
    name : string;
    type : 'text' | 'password' | 'email' | 'number' | 'checkbox' | 'radio' | 'date';
    placeholder ?: string;
    children ?: React.ReactNode;
}

export const FormField = (props : FormFieldProp) => {

    const fieldStyle : CSSProperties = {
        marginBottom: '12px',
        minHeight: '48px',
        padding: '8px 12px',
        border: '1px solid #CCCCCC',
        borderRadius: '4px',
        fontSize: '16px',
    }

    if(eitherFrom(['text', 'password', 'email', 'number'], props.type)) { return (
        <div className="d-flex flex-column w-100 mb-3">
            <div className="d-flex">
                <p className="m-0 mb-2">{props.label}</p>
                {props.type === 'password' ? <a href="/forgot-password" style={{marginLeft: 'auto', fontSize: '14px', textDecoration: 'none', color: 'var(--primary-color)'}}>Forgot Password?</a> : null}
            </div>               
            <input style={fieldStyle} className="w-100" type={props.type || "text"} name={props.name} placeholder={props.placeholder}  />
            {props.children}
        </div>
        ) 
    } else if(eitherFrom(['checkbox', 'radio'], props.type)) {
        return (
            <div className="d-flex align-items-center mb-3">
                <input style={{marginRight: '8px'}} type={props.type} name={props.name} />
                <label>{props.label}</label>
                {props.children}
            </div>
        )
    }
}

const FormSubmit = ({ text, onSubmit }: { text: string; onSubmit: () => void }) => {
    return (
        <button type="submit" className="btn w-100 mt-3" onClick={onSubmit} style={{backgroundColor: 'var(--primary-color)', fontWeight: 600, color: 'var(--secondary-color)', minHeight: '48px'}}>{text}</button>
    );
}

export const FormCreateAnAccount = () => {
    return (
        <div className="d-flex justify-content-center align-items-center w-100 mt-4">   
            <p>Don't have an account? <a href="/register" style={{color: 'var(--primary-color)', textDecoration: 'none'}}>Register</a></p>
        </div>
    );
}