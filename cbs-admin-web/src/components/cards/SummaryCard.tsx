import type { CSSProperties } from "react";
import summaryCardStyle from './SummaryCard.module.css'
export interface SummaryCardProp {
    className? : string,
    colStartEnd? : string[],
    rowStartEnd?: string[]
    children?: React.ReactNode
    hasCard? : boolean,
    height? : string,
    maxHeight? : string
    width? : string,
    expandOnHover? : boolean,
    hasBorder? : boolean
}

export const SummaryCard = (props : SummaryCardProp) => {
    const {
        className = '',
        colStartEnd = ['inherit', 'inherit'],
        rowStartEnd = ['inherit', 'inherit'],
        children,
        hasCard = true,
        width = 'initial',
        height = "initial",
        maxHeight = "initial",
        expandOnHover = true,
        hasBorder = false
    } = props;


    return (
        <>
            <div className={`${className} ${props.expandOnHover ?? summaryCardStyle['summary-card-hover']}`} style={{transition: 'all 0.3s ease-in-out', minWidth: '120px', minHeight: '50px', width: width, height : height, maxHeight : maxHeight, backgroundColor: `${hasCard ? 'var(--secondary-color)' : 'transparent'}`, borderRadius: '12px', gridColumnStart : `${colStartEnd[0]}`, gridColumnEnd : `${colStartEnd[1]}`, gridRowStart : `${rowStartEnd[0]}`, gridRowEnd : `${rowStartEnd[1]}`, border: hasBorder ? '0.25px solid lightgray' : 'none'}}>
                {children}
            </div>
        </>
    );
}


export interface SummaryCardIconProp{
    fontSize?: string
}

export const SummaryCardIcon = {
    generateRandomBg : (prop : SummaryCardIconProp) : CSSProperties[] => {
        const hue = Math.random() * 360;
        const bg = `hsla(${hue}, 75%, 75%, 1.00)`
        //const fg = `hsla(${hue}, 75%, 25%, 1.00)`
        const fg = `linear-gradient(180deg, hsla(${hue}, 75%, 65%, 1.00) 0%, hsla(${hue}, 75%, 45%, 1.00) 100%)`
        return [
            {
                borderRadius: '16px',
                backgroundColor : bg,
                width: '48px',
                height: '48px'
            } as CSSProperties,
            {
                fontSize: prop.fontSize ?? '1rem', 
                background: fg,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                
            }as CSSProperties

            // For the icon, it needs to have text-fill-color: transparent
            // But now, it is supplemented by WebkitTextFillColor for certain browsers.
            // That means it only works on browsers with WebkitSupport
        ];
    },
    Person : (prop : SummaryCardIconProp) => {
        const styles = SummaryCardIcon.generateRandomBg(prop);

        return (
            <>
                <div className="d-flex p-2 justify-content-center align-items-center" style={styles[0]}>
                    <i className="bi bi-person-fill" style={styles[1]}></i>
                </div>
            </>
        );
    },
}
