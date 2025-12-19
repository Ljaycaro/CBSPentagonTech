import type { CSSProperties } from "react";
import summaryCardStyle from './SummaryCard.module.css'
export interface SummaryCardProp {
    className? : string,
    colStartEnd? : string[],
    rowStartEnd?: number[]
    children?: React.ReactNode
    hasCard? : boolean,
    height? : string,
    width? : string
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
        
    } = props;


    return (
        <>
            <div className={`${className} ${summaryCardStyle['summary-card-hover']}`} style={{transition: 'all 0.3s ease-in-out', minWidth: '120px', minHeight: '50px', width: width, height : height, backgroundColor: `${hasCard ? 'var(--secondary-color)' : 'transparent'}`, borderRadius: '12px', gridColumnStart : `${colStartEnd[0]}`, gridColumnEnd : `${colStartEnd[1]}`}}>
                {children}
            </div>
        </>
    );
}


export interface SummaryCardIconProp{
    fontSize?: string
}

export const SummaryCardIcon = {
    generateRandomBg : () : CSSProperties => {
        const hue = Math.random() * 360;
        const bg = `hsla(${hue}, 75%, 75%, 1.00)`
        return {
            borderRadius: '16px',
            backgroundColor : bg,
            width: '48px',
            height: '48px'
        }
    },
    Person : (prop : SummaryCardIconProp) => {
        return (
            <>
                <div className="d-flex p-2 justify-content-center align-items-center" style={SummaryCardIcon.generateRandomBg()}>
                    <i className="bi bi-person-fill" style={{fontSize: prop.fontSize ?? '1rem', color: 'var(--secondary-color)'}}></i>
                </div>
            </>
        );
    },
}
