import { useMemo, type CSSProperties } from "react";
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

export interface SummaryCardIconProp {
    fontSize?: string;
    seed?: string; // Add a seed prop to ensure color stability
}

export const SummaryCardIcon = {
    // Helper to turn a string into a consistent hue (0-360)
    getHueFromString: (str: string): number => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return Math.abs(hash) % 360;
    },

    generateStyles: (prop: SummaryCardIconProp): CSSProperties[] => {
        // Use the seed if provided, otherwise default to a fixed hue or random ONE-TIME
        const hue = prop.seed ? SummaryCardIcon.getHueFromString(prop.seed) : 200; 

        const bg = `hsla(${hue}, 75%, 90%, 1.00)`; // Lightened background for better contrast
        const fg = `linear-gradient(180deg, hsla(${hue}, 75%, 65%, 1.00) 0%, hsla(${hue}, 75%, 45%, 1.00) 100%)`;

        return [
            {
                borderRadius: '12px',
                backgroundColor: bg,
                width: '48px',
                height: '48px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            } as CSSProperties,
            {
                fontSize: prop.fontSize ?? '1.5rem',
                backgroundImage: fg,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'inline-block'
            } as CSSProperties
        ];
    },

    Person: (prop: SummaryCardIconProp) => {
        // useMemo ensures the style isn't recalculated unless fontSize or seed changes
        const styles = useMemo(() => SummaryCardIcon.generateStyles(prop), [prop.fontSize, prop.seed]);

        return (
            <div style={styles[0]}>
                <i className="bi bi-person-fill" style={styles[1]}></i>
            </div>
        );
    },
};