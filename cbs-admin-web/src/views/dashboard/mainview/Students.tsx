import { useEffect, useState } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { SearchBar } from "../../../components/SearchBar";
import { ProfileCard } from "../../../components/cards/ProfileCard";
import { BookingTable } from "../../../components/table/Table";
import { useFetchStudents } from "../../../hooks/api/useFetchStudents";
import type { StudentDTO, StudentListDTO } from "../../../dto/studentDto";

export const Student = () => {

    const [searchRegEx, setSearchRegEx] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    const [filteredData, setFilteredData] = useState<StudentDTO[]>([]);
    const {fetch, headers} = useFetchStudents();

    const toggleDisplayItem = () => {
        if(displayItemAs == 'list') setDisplayItemAs('grid');
        else setDisplayItemAs('list');
    }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const searchExp = new RegExp(searchRegEx);
                const studentList = await fetch(2);
                const fd = studentList.data.filter((e) => `${e.last_name}, ${e.first_name} ${e.course_name} ${e.course_abbrev}`.match(searchExp));
                setFilteredData(fd);
            } catch (err) {
                setFilteredData([]);
            }
        }

        fetchData();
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
                            <ProfileCard key={idx} name={`${entry.first_name} ${entry.last_name}`} description={`${entry.course_abbrev} - ${entry.year_level} Year ${entry.department_abbrev}`} />
                        )
                    }) : (
                        <SummaryCard expandOnHover={false} hasCard={true} className="d-flex flex-row justify-content-between p-4" colStartEnd={['1', '6']} rowStartEnd={['3', '6']}>
                            <BookingTable header={headers} data={filteredData}/>
                        </SummaryCard>
                    )
                }
            </GridContainer>
        </>
    );
}