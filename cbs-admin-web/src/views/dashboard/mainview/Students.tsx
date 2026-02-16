import { useEffect, useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { SearchBar } from "../../../components/SearchBar";
import { ProfileCard } from "../../../components/cards/ProfileCard";
import { BookingTable } from "../../../components/table/Table";

export const Student = () => {

    const [searchRegEx, setSearchRegEx] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    const [filteredData, setFilteredData] = useState<{ name: string, program: string, yearLevel: string, collegeDepartment: string }[]>([]);


    const data = [
        { name: 'Ethan Van Q. Gamat', program: 'Computer Science', yearLevel: '3rd', collegeDepartment: 'CEAT Department' },
        { name: 'Jaesar Justin P. Malunes', program: 'Information Technology', yearLevel: '2nd', collegeDepartment: 'CEAT Department' },
        { name: 'Louis Jay Caro', program: 'Nursing', yearLevel: '3rd', collegeDepartment: 'CHS Department' },
        { name: 'Christian Gales', program: 'Hospitality Management', yearLevel: '3rd', collegeDepartment: 'BC Department' },
        { name: 'Jevin Soubiron', program: 'Accountancy', yearLevel: '4th', collegeDepartment: 'BC Department' },
        { name: 'Maria Angelica Dela Cruz', program: 'Business Administration', yearLevel: '2nd', collegeDepartment: 'BC Department' },
        { name: 'Rafael S. Mendoza', program: 'Psychology', yearLevel: '1st', collegeDepartment: 'CAS Department' },
        { name: 'Angela Marie Santos', program: 'Education', yearLevel: '2nd', collegeDepartment: 'COE Department' },
        { name: 'Mark Anthony Reyes', program: 'Civil Engineering', yearLevel: '4th', collegeDepartment: 'CEAT Department' },
        { name: 'Kimberly Joy Torres', program: 'Mechanical Engineering', yearLevel: '4th', collegeDepartment: 'CEAT Department' },
        { name: 'Jonathan Paul Rivera', program: 'Electrical Engineering', yearLevel: '3rd', collegeDepartment: 'CEAT Department' },
        { name: 'Nicole Faith Hernandez', program: 'Architecture', yearLevel: '5th', collegeDepartment: 'CEAT Department' },
        { name: 'Aaron Miguel Castillo', program: 'Agriculture', yearLevel: '2nd', collegeDepartment: 'CA Department' },
        { name: 'Chloe Mae Delos Santos', program: 'Medical Technology', yearLevel: '3rd', collegeDepartment: 'CHS Department' },
        { name: 'Vincent Dela Fuente', program: 'Pharmacy', yearLevel: '4th', collegeDepartment: 'CHS Department' },
        { name: 'Patricia Gomez', program: 'Social Work', yearLevel: '1st', collegeDepartment: 'CAS Department' },
        { name: 'Samuel Cruz', program: 'Political Science', yearLevel: '2nd', collegeDepartment: 'CAS Department' },
        { name: 'Teresa Lopez', program: 'Criminology', yearLevel: '3rd', collegeDepartment: 'CAS Department' },
        { name: 'Diego Ramos', program: 'Fine Arts', yearLevel: '1st', collegeDepartment: 'CAS Department' },
        { name: 'Gabrielle Santos', program: 'Biology', yearLevel: '2nd', collegeDepartment: 'CAS Department' },
        { name: 'Hannah Joy Perez', program: 'Chemistry', yearLevel: '3rd', collegeDepartment: 'CAS Department' },
        { name: 'Miguel Antonio Lao', program: 'Mathematics', yearLevel: '2nd', collegeDepartment: 'CAS Department' },
        { name: 'Sarah Lynn Bautista', program: 'Communication', yearLevel: '1st', collegeDepartment: 'CAS Department' },
        { name: 'Leo Sanchez', program: 'Physical Education', yearLevel: '2nd', collegeDepartment: 'COE Department' },
        { name: 'Isabella Marie Navarro', program: 'Information Systems', yearLevel: '3rd', collegeDepartment: 'BC Department' }
    ];

    const label = [
        {
            key : 'name',
            label : 'NAME'
        },
        {
            key : 'program',
            label : 'PROGRAM'
        },
        {
            key : 'yearLevel',
            label : 'YEAR LEVEL'
        },
        {
            key : 'collegeDepartment',
            label : 'COLLEGE DEPARTMENT'
        }
    ];

    const toggleDisplayItem = () => {
        if(displayItemAs == 'list') setDisplayItemAs('grid');
        else setDisplayItemAs('list');
    }

    useEffect(() => {
        try {
            const searchExp = new RegExp(searchRegEx);
            const fd = data.filter((e) => e.name.match(searchExp));
            setFilteredData(fd);
        } catch (err) {
            setFilteredData(data);
        }
    }, [searchRegEx, displayItemAs, filterBy, order]);

    return (
        <>
            <GridContainer nCol={5}>
                <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-between">
                    <h3 className="m-0 text-primary">Students</h3>
                    <SearchBar setValue={setSearchRegEx} placeholder="Search Students"/>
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


                </SummaryCard>

                {
                    (displayItemAs == 'grid') ? 

                    filteredData.map( (entry, idx) => {
                        return (
                            <ProfileCard key={idx} name={entry.name} description={`${entry.program} - ${entry.yearLevel} Year ${entry.collegeDepartment}`} />
                        )
                    }) : (
                        <SummaryCard expandOnHover={false} hasCard={true} className="d-flex flex-row justify-content-between p-4" colStartEnd={['1', '6']} rowStartEnd={['3', '6']}>
                            <BookingTable header={label} data={filteredData}/>
                        </SummaryCard>
                    )
                }
            </GridContainer>
        </>
    );
}