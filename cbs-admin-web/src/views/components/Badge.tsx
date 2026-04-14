export const Badge = (props: { level: string, text : string}) => {
    return (
        <p className={`m-0 mx-1 status-badge priority-${props.level.toLowerCase()}`}>{String(props.text)}</p>
    );
}

export const StatusBadge = (props: { level: string, text : string}) => {
    return (
        <p className={`m-0 mx-1 status-badge status-${props.level.toLowerCase()}`}>{String(props.text)}</p>
    );
}