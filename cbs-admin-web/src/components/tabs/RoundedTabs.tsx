import { useEffect, useRef, useState } from "react";

export interface TabState {
    key : string,
    label : string
}

export interface RoundedTabsProp {
    states : TabState[]
    currentState : string,
    setCurrentState : (key: string) => void
}

export const RoundedTabs = (props : RoundedTabsProp) => {

    const {states, currentState, setCurrentState} = props;

    const containerRef = useRef<HTMLDivElement>(null);
    const tabRefs = useRef<Array<HTMLDivElement>>([]);
    const [indicator, setIndicator] = useState({ left: 0, width: 0, top: 0, height: 0, borderRadius: 9999 });

    // measure and position indicator based on currentState
    const updateIndicator = () => {
        const container = containerRef.current;
        if(!container) return;
        const activeIndex = states.findIndex(s => s.key === currentState);
        const target = tabRefs.current[activeIndex >= 0 ? activeIndex : 0];
        if(!target) return;

        const containerRect = container.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();

        // add a small horizontal padding so the indicator isn't tight to the text
        const horizontalPadding = 8;
        let left = targetRect.left - containerRect.left + container.scrollLeft - horizontalPadding;
        let width = targetRect.width + horizontalPadding * 2;

        // clamp indicator to stay within container
        const maxLeft = Math.max(0, container.clientWidth - 4);
        if (left < 0) left = 0;
        if (left + width > container.clientWidth) width = container.clientWidth - left;

        const padding = 6; // container padding
        const containerHeight = container.clientHeight || containerRect.height;
        const height = Math.max(containerHeight - padding * 2, 36);
        const top = Math.max((containerHeight - height) / 2, 4);
        const borderRadius = Math.min(height / 2, 9999);

        setIndicator({ left, width, top, height, borderRadius });
    }

    useEffect(() => {
        // set initial positions after first render
        updateIndicator();
        const onResize = () => updateIndicator();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [states]);

    useEffect(() => {
        // update when currentState changes
        updateIndicator();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentState]);

    return (
        <>
            <div
                ref={containerRef}
                role="tablist"
                className="d-flex flex-row shadow-sm thin-outline align-items-center px-2"
                style={{borderRadius: '9999px', position: 'relative', overflow: 'hidden', padding: '6px', minHeight: '48px', backgroundColor: 'var(--secondary-color)'}}
            >
                {/* sliding indicator */}
                <div
                    aria-hidden
                    style={{
                        position: 'absolute',
                        left: 0,
                        top: indicator.top,
                        transform: `translateX(${indicator.left}px)`,
                        width: indicator.width,
                        height: indicator.height,
                        backgroundColor: 'var(--primary-color)',
                        borderRadius: indicator.borderRadius,
                        transition: 'transform 300ms cubic-bezier(.2,.8,.2,1), width 300ms cubic-bezier(.2,.8,.2,1), height 300ms cubic-bezier(.2,.8,.2,1)'
                    }}
                />

                {states.map((state, idx) => {
                    const selected = state.key === currentState;
                    return (
                        <div
                            key={state.key}
                            ref={(el) => (tabRefs.current[idx] = el!) as any}
                            role="tab"
                            aria-selected={selected}
                            onClick={() => setCurrentState(state.key)}
                            className="mx-1"
                            style={{
                                zIndex: 2,
                                cursor: 'pointer',
                                borderRadius: 9999,
                                color: selected ? 'var(--secondary-color)' : 'black',
                                // keep font-weight consistent to avoid layout shifts
                                fontWeight: 500,
                                userSelect: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '0 12px',
                                height: '100%',
                                transition: 'color 300ms ease, transform 300ms ease'
                            }}
                        >
                            {state.label}
                        </div>
                    )
                })}
            </div>
        </>
    );
}