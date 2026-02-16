import { useEffect, useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { Button } from "../../../components/buttons/Button";
import { SearchBar } from "../../../components/SearchBar";
import { ProfileCard } from "../../../components/cards/ProfileCard";
import { BookingTable } from "../../../components/table/Table";

export const Faculty = () => {

    const [searchRegEx, setSearchRegEx] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    const [filteredData, setFilteredData] = useState<{name : string, department : string, collegeDepartment:  string}[]>([]);

    const data = [
        { name: 'Dr. Amelia Ruiz', department: 'Computer Science', collegeDepartment: 'CEAT Department' },
        { name: 'Prof. Gabriel Santos', department: 'Civil Engineering', collegeDepartment: 'CEAT Department' },
        { name: 'Dr. Liza Ortega', department: 'Mechanical Engineering', collegeDepartment: 'CEAT Department' },
        { name: 'Prof. Ramon Delgado', department: 'Electrical Engineering', collegeDepartment: 'CEAT Department' },
        { name: 'Dr. Patricia Mendoza', department: 'Architecture', collegeDepartment: 'CEAT Department' },
        { name: 'Prof. Helena Cruz', department: 'Nursing', collegeDepartment: 'CHS Department' },
        { name: 'Dr. Mark Villar', department: 'Pharmacy', collegeDepartment: 'CHS Department' },
        { name: 'Prof. Karen Alvarez', department: 'Medical Technology', collegeDepartment: 'CHS Department' },
        { name: 'Dr. Josephine Reyes', department: 'Psychology', collegeDepartment: 'CAS Department' },
        { name: 'Prof. Miguel Fernandez', department: 'Political Science', collegeDepartment: 'CAS Department' },
        { name: 'Dr. Sofia Navarro', department: 'Biology', collegeDepartment: 'CAS Department' },
        { name: 'Prof. Daniel Lopez', department: 'Chemistry', collegeDepartment: 'CAS Department' },
        { name: 'Dr. Teresa Valdez', department: 'Mathematics', collegeDepartment: 'CAS Department' },
        { name: 'Prof. Aaron Mallari', department: 'Communication', collegeDepartment: 'CAS Department' },
        { name: 'Dr. Bianca Ramos', department: 'Fine Arts', collegeDepartment: 'CAS Department' },
        { name: 'Prof. Samuel Ortiz', department: 'Education', collegeDepartment: 'COE Department' },
        { name: 'Dr. Lorna Pascual', department: 'Physical Education', collegeDepartment: 'COE Department' },
        { name: 'Prof. Victor Lim', department: 'Accountancy', collegeDepartment: 'BC Department' },
        { name: 'Dr. Rachel Tan', department: 'Business Administration', collegeDepartment: 'BC Department' },
        { name: 'Prof. Oscar Villanueva', department: 'Hospitality Management', collegeDepartment: 'BC Department' },
        { name: 'Dr. Irene Santiago', department: 'Information Technology', collegeDepartment: 'CEAT Department' },
        { name: 'Prof. Carlo Bautista', department: 'Agriculture', collegeDepartment: 'CA Department' },
        { name: 'Dr. Melinda Garcia', department: 'Social Work', collegeDepartment: 'CAS Department' },
        { name: 'Prof. Edwin Reyes', department: 'Criminology', collegeDepartment: 'CAS Department' },
        { name: 'Dr. Angela Torres', department: 'Information Systems', collegeDepartment: 'BC Department' }
    ];

    const label = [
        { key: 'name', label: 'NAME' },
        { key: 'department', label: 'DEPARTMENT' },
        { key: 'collegeDepartment', label: 'COLLEGE DEPARTMENT' }
    ];

    const toggleDisplayItem = () => {
        if(displayItemAs == 'list') setDisplayItemAs('grid');
        else setDisplayItemAs('list');
    }

    useEffect( () => {
        const searchExp = new RegExp(searchRegEx);
        const filteredData = data.filter( (e) => e.name.match(searchExp));


        setFilteredData(filteredData)
    }, [searchRegEx, displayItemAs, filterBy, order])

    return (
        <>
            <GridContainer nCol={5}>
                <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-between">
                    <h3 className="m-0 text-primary">Faculty</h3>
                    <SearchBar setValue={setSearchRegEx} placeholder="Search Faculty"/>
                </SummaryCard>
                <SummaryCard height="48px" hasCard={false} colStartEnd={['1', '6']} expandOnHover={false} className="d-flex flex-row justify-content-between">

                    {/* Filter Buttons */}
                    <div className='d-flex justify-content-center align-items-center h-100 w-25' style={{border: '0.25px solid lightgray', backgroundColor: 'var(--secondary-color)', borderRadius: '12px', cursor: 'pointer'}}>
                        
                        <div className="d-flex w-100 justify-content-center align-items-center " onClick={()=>{toggleDisplayItem()}}>
                            {(displayItemAs == 'grid') ? <i style={{fontSize: '1.2rem'}} className="bi bi-grid"></i> : <i style={{fontSize: '1.2rem'}} className="bi bi-list-ul"></i>}
                            
                        </div>
                        <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                        
                        <div className="d-flex w-100 justify-content-center align-items-center mx-2">
                            <i style={{fontSize: '1.2rem'}} className="bi bi-funnel"></i>
                            <h6 className="m-0 ms-2">Filter By</h6>
                        </div>
                        <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                        <div className="d-flex w-100 justify-content-center align-items-center">
                            {/* <i style={{fontSize: '1.2rem'}} className="bi bi-grid"></i> */}
                            <h6 className="m-0 text">A-Z</h6>
                        </div>
                        
                    </div>

                    <Button.Blue>Add New Faculty</Button.Blue>

                </SummaryCard>

                {
                    (displayItemAs == 'grid') ?
                    filteredData?.map((entry, idx) => (
                        <ProfileCard key={idx} name={entry.name} description={`${entry.department} - ${entry.collegeDepartment}`} />
                    )) : (
                        <SummaryCard expandOnHover={false} hasCard={true} className="d-flex flex-row justify-content-between p-4" colStartEnd={['1', '6']} rowStartEnd={['3', '6']}>
                            <BookingTable header={label} data={filteredData}/>
                        </SummaryCard>
                    )
                }

            </GridContainer>
        </>
    );
}