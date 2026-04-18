import type { CSSProperties } from "@mui/material";
import type React from "react";
import { useState } from "react";

interface ButtonProp {
    width? : string,
    height? : string,
    children? : React.ReactNode,
    bgColor? : string,
    fgColor? : string,
    onClick? : () => void
}

export const Button = {
    buttonLayout : (bgColor : string, textColor : string) => {
        return {
            border: '0px',
            borderRadius: '20px',
            fontFamily: 'var(--primary-font)',
            fontWeight: 600,
            backgroundColor : bgColor,
            color: textColor,
            padding: '4px 16px'
        } as CSSProperties
    },
    Classic : (props : ButtonProp) => {
        const {
            width = '100%',
            height= '48px',
            bgColor = 'darkgray',
            fgColor = '#FFFFFF'
        } = props;

        const highlight : CSSProperties= {
            filter: 'brightness(110%)'
        };

        const [onHover, setOnHover] = useState(false);

        return (
            <button onClick={props.onClick} onMouseEnter={ ()=>{setOnHover(true)}} onMouseLeave={()=>{setOnHover(false)}} style={{...Button.buttonLayout(bgColor, fgColor), ...(onHover ? highlight : {})}}>{props.children}</button>
        )
    },
    Blue : (props : ButtonProp) => {
        return <Button.Classic onClick={props.onClick} bgColor={'#4379EE'} >{props.children}</Button.Classic>
    },

    Red : (props : ButtonProp) => {
        return <Button.Classic onClick={props.onClick} bgColor={'#ee4343ff'} >{props.children}</Button.Classic>
    },

    Details : (props : ButtonProp) => {
        return <Button.Classic onClick={props.onClick} bgColor={'#E2EAF8'} fgColor={'#202224'}>{props.children}</Button.Classic>
    }
}