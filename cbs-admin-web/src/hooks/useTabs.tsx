import { useState } from "react";

export interface TabInterface{
    id: string;
    label: string;
}
export const useTabs = (tabs: TabInterface[]) => {
    const [currentTab, setCurrentTab] = useState<string>(tabs[0]?.id || '');

    const tabsElement = () => (
        <div className="d-flex w-100 h-100 bg-transparent" style={{borderBottom: '0.5px solid lightgray', outline: 'none'}}>
            {
                tabs.map( (tab, index) => {
                    return (
                        <button key={tab.id} style={{...tabStyle, ...(index === 0 ? roundedTopLeft : index === tabs.length - 1 ? roundedTopRight : {})}} onClick={() => setCurrentTab(tab.id)} className={` w-100 h-100 transition px-4 py-3 ${currentTab == tab.id ? 'color-primary text-white' : 'text-gray-700 bg-transparent'}`}>
                            {tab.label}
                        </button>
                    )
                })
            }
        </div>
    )

    return {tabsElement, currentTab};

}

const tabStyle : React.CSSProperties = {
    border: 'none',
    outline: 'none',
    cursor: 'pointer',
    fontWeight: '500'
}

const roundedTopLeft : React.CSSProperties = {
    borderTopLeftRadius: '12px'
}

const roundedTopRight : React.CSSProperties = {
    borderTopRightRadius: '12px'
}