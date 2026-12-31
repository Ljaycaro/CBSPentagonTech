import { useState, type CSSProperties } from "react";
import { useAjax } from "../../hooks/useAjax";
import { eitherFrom } from "../../util/logicTypes";
import { useAuth } from "../../hooks/auth";

export interface FormProps {
    method : 'GET' | 'POST' | 'PUT' | 'DELETE';
    action? : string;
    children : React.ReactNode;
    submitButtonText? : string;
    className? : string;
    style? : CSSProperties;
    hasCreateAccountLink? : boolean;
    onSubmit? : (e: React.FormEvent<HTMLFormElement>) => void;
}

export const Form = (prop: FormProps) => {
  return (
    <form
      className={`${prop.className} d-flex w-100 flex-column`}
      style={prop.style}
      onSubmit={prop.onSubmit}
    >
      {prop.children}

      <FormSubmit text={prop.submitButtonText || "Ok"} />

      {prop.hasCreateAccountLink ? <FormCreateAnAccount /> : null}
    </form>
  );
};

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

const FormSubmit = ({ text }: { text: string }) => {
  return (
    <button
      type="submit"
      className="btn w-100 mt-3"
      style={{
        backgroundColor: "var(--primary-color)",
        fontWeight: 600,
        color: "var(--secondary-color)",
        minHeight: "48px",
      }}
    >
      {text}
    </button>
  );
};

export const FormCreateAnAccount = () => {
    return (
        <div className="d-flex justify-content-center align-items-center w-100 mt-4">   
            <p>Don't have an account? <a href="/register" style={{color: 'var(--primary-color)', textDecoration: 'none'}}>Register</a></p>
        </div>
    );
}

export const FormLoginAccount = () => {
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: Record<string, any>) => {
    setError(null);
    try {
      await login(data.email, data.password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  };

  return (
    <Form
      method="POST"
      submitButtonText="Login"
      className="w-100 mt-4"
      hasCreateAccountLink
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());
        handleSubmit(data);
      }}>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <FormField
        label="Email Address"
        name="email"
        type="email"
        placeholder="Enter your email"
      />

      <FormField
        label="Password"
        name="password"
        type="password"
        placeholder="Enter your password"
      />

      <FormField
        label="Remember Me"
        name="rememberMe"
        type="checkbox"
      />
    </Form>
  );
};