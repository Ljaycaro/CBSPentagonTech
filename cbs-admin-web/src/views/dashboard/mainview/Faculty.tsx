import { useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { Button } from "../../../components/buttons/Button";
import { SearchBar } from "../../../components/SearchBar";

export const Faculty = () => {

    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');

    const toggleDisplayItem = () => {
        if(displayItemAs == 'list') setDisplayItemAs('grid');
        else setDisplayItemAs('list');
    }

    return (
        <>
            <GridContainer>
                <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '5']} className="d-flex align-items-center justify-content-between">
                    <h3 className="m-0 text-primary">Faculties</h3>
                    <SearchBar placeholder="Search Faculty"/>
                </SummaryCard>
                <SummaryCard height="48px" hasCard={false} colStartEnd={['1', '5']} expandOnHover={false} className="d-flex flex-row justify-content-between">

                    {/* Filter Buttons */}
                    <div className='d-flex justify-content-center align-items-center h-100 w-25' style={{border: '0.25px solid lightgray', backgroundColor: 'var(--secondary-color)', borderRadius: '12px'}}>
                        
                        <div className="d-flex w-100 justify-content-center align-items-center" onClick={()=>{toggleDisplayItem()}}>
                            {(displayItemAs == 'grid') ? <i style={{fontSize: '1.2rem'}} className="bi bi-grid"></i> : <i style={{fontSize: '1.2rem'}} className="bi bi-list-ul"></i>}
                            
                        </div>
                        <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                        
                        <div className="d-flex w-100 justify-content-center align-items-center">
                            <i style={{fontSize: '1.2rem'}} className="bi bi-funnel"></i>
                            <h6 className="m-0 ms-2">Filter By</h6>
                        </div>
                        <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                        <div className="d-flex w-100 justify-content-center align-items-center">
                            {/* <i style={{fontSize: '1.2rem'}} className="bi bi-grid"></i> */}
                            <h6 className="m-0 text">ASC</h6>
                        </div>
                        
                    </div>

                    <Button.Blue>Add New Faculty</Button.Blue>

                </SummaryCard>
            </GridContainer>
        </>
    );
}