import type { CSSProperties } from "react";

export interface GridContainerProp {
    gapX? : string;
    gapY? : string;
    nCol? : number;
    nRow? : number;
    children? : React.ReactNode
}

export const GridContainer = (props : GridContainerProp) => {
    const defaultGap = '28px';
    const gridStyle : CSSProperties = {
        display: 'grid',
        padding: `${props.gapY ?? defaultGap} ${props.gapX ?? defaultGap} ${props.gapY ?? defaultGap} ${props.gapX ?? defaultGap}`,
        rowGap : props.gapY ?? defaultGap,
        columnGap : props.gapX ?? defaultGap,
        gridTemplateColumns : `repeat(${props.nCol ?? '4'}, 1fr)`,
        gridTemplateRows : !!props.nRow ? `repeat(${props.nRow}, 1fr)` : 'auto 1fr',
        
    }

    return (
        <>
            <div className="" style={gridStyle}>
                {props.children}
            </div>
        </>
    )
}