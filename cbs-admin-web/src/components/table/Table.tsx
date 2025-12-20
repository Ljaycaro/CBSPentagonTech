interface TableHeader{
    key : string,
    label : string
}

import React, { useEffect, useRef, useState } from 'react';

interface TableRow{
    [key : string] : any
}

export interface TableProp {
    header : TableHeader[],
    data : TableRow[],
    className?: string
}


export const CBSTable = (props : TableProp) => {
    const headerRef = useRef<HTMLDivElement | null>(null);
    const bodyRef = useRef<HTMLDivElement | null>(null);
    const [scrollbarWidth, setScrollbarWidth] = useState(0);

    useEffect(() => {
        const update = () => {
            const el = bodyRef.current;
            const scrollW = el ? (el.offsetWidth - el.clientWidth) : 0;
            setScrollbarWidth(scrollW);
        };
        update();
        const ro = new ResizeObserver(update);
        if (bodyRef.current) ro.observe(bodyRef.current);
        window.addEventListener('resize', update);
        return () => {
            ro.disconnect();
            window.removeEventListener('resize', update);
        };
    }, [props.data]);

    return (
        <>
            <div className={"d-flex flex-column w-100 " + (props.className ?? '')} style={{flex: 1, minHeight: 0, cursor: 'pointer'}}>
                <div ref={headerRef} className="d-flex flex-row w-100" style={{height: 'min-content', borderRadius : '12px', backgroundColor : 'var(--light-blue-color)', paddingRight: scrollbarWidth ? `${scrollbarWidth}px` : undefined}}>
                    {
                        props.header.map( (header) => {
                            return (
                                <div key={header.key} className="d-flex justify-content-center align-items-center py-3" style={{flex: 1, minWidth: 0}}>
                                    <h6 className="m-0 text">{header.label}</h6>
                                </div>
                            )
                        })
                    }
                </div>
                <div ref={bodyRef} style={{flex: 1, overflowY: 'auto', minHeight: 0}}>
                    {
                        props.data.map( (row) => {
                            return (
                                <div key={row.key} className="d-flex w-100 justify-content-center align-items-center" style={{}}>
                                    {row.cell}
                                </div>
                            )
                        })
                    }
                </div>
            </div>
        </>
    );
}

export const BookingTable = (props : TableProp) => {

    // Normalize header input so CBSTable receives { key, label } objects
    const header = (props.header as any).map((h: any, idx: number) => {
        return (typeof h === 'string') ? { key: String(idx), label: h } : h;
    });

    // Map incoming data rows into CBSTable rows; render cells according to header order
    const data = props.data.map( (e, rowIndex) => {
        const cell = (
            <div className="d-flex flex-row w-100">
                {
                    header.map((h: { key: string; }, i: React.Key | null | undefined) => {
                        const val = e[h.key];
                        const isStatus = h.key === 'status';
                        const isPriority = h.key === 'priorityLevel';
                        let content: React.ReactNode;

                        if (isStatus) {
                            const status = String(val ?? '').trim().toLowerCase();
                            let statusClass = 'status-pending';
                            if (status === 'finished') statusClass = 'status-finished';
                            else if (status === 'cancelled') statusClass = 'status-cancelled';
                            else if (status === 'in progress' || status === 'inprogress' || status === 'in_progress') statusClass = 'status-in-progress';

                            content = (
                                <p className={`m-0 status-badge ${statusClass}`}>{String(val ?? '')}</p>
                            );
                        } else if (isPriority) {
                            const pr = String(val ?? '').trim().toLowerCase();
                            let prClass = 'priority-low';
                            if (pr === 'high') prClass = 'priority-high';
                            else if (pr === 'medium') prClass = 'priority-medium';
                            else if (pr === 'low') prClass = 'priority-low';

                            content = (
                                <p className={`m-0 status-badge ${prClass}`}>{String(val ?? '')}</p>
                            );
                        } else {
                            content = <p className="m-0">{String(val ?? '')}</p>;
                        }

                        return (
                            <div key={i} className="d-flex w-100 justify-content-center align-items-center py-3" style={{borderBottom: `${rowIndex < props.data.length-1 ? '0.5px solid var(--light-gray-color)' : 'none'}`}}>
                                {content}
                            </div>
                        )
                    })
                }
            </div>
        );
        return { key: (e.key ?? `row-${rowIndex}`), cell };
    })

    return (
        <CBSTable className={props.className} header={header} data={data}/>
    );
}