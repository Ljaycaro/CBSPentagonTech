import { useEffect, useState, useMemo, useContext } from "react";
import { SummaryCard } from "../../../../components/cards/SummaryCard";
import { GridContainer } from "../../../../components/grid/GridContainer";
import { Button } from "../../../../components/buttons/Button";
import { SearchBar } from "../../../../components/SearchBar";
import { ProfileCard } from "../../../../components/cards/ProfileCard";
import { BookingTable } from "../../../../components/table/Table";
import { useFetchFaculty } from "../../../../hooks/api/useFetchFaculty";
import { CircularProgress, Box } from "@mui/material";
import { MainViewContext } from "../../Dashboard";
import { FacultyMember } from "./FacultyMember";

export const Faculty = () => {
    const [searchRegEx, setSearchRegEx] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>(localStorage.getItem('facultyDisplay') === 'grid' ? 'grid' : 'list');
    
    // Use the new hook properties
    const { fetch, facultyMembers, headers, loading } = useFetchFaculty();

    const mainViewContext = useContext(MainViewContext);

    const toggleDisplayItem = () => {
        localStorage.setItem('facultyDisplay', displayItemAs === 'list' ? 'grid' : 'list');
        setDisplayItemAs(prev => prev === 'list' ? 'grid' : 'list');
    }

    // Initial Fetch
    useEffect(() => {
        fetch(1);
    }, []); // Run once on mount



    // Filter data based on search input
    const filteredData = useMemo(() => {

        facultyMembers.forEach(f => {
            f.onClick = () => {
                mainViewContext.setMainView(<FacultyMember faculty_id={f.faculty_id} />);
            }
        });
        
        if (!searchRegEx) return facultyMembers;
        
        try {
            const searchExp = new RegExp(searchRegEx, 'i'); // 'i' for case-insensitive
            return facultyMembers.filter((e) => e.name.match(searchExp));
        } catch (e) {
            // If regex is invalid while typing, return all or empty
            return facultyMembers;
        }
    }, [searchRegEx, facultyMembers]);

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
                        <div className="d-flex w-100 justify-content-center align-items-center " onClick={toggleDisplayItem}>
                            {(displayItemAs === 'grid') ? <i style={{fontSize: '1.2rem'}} className="bi bi-grid"></i> : <i style={{fontSize: '1.2rem'}} className="bi bi-list-ul"></i>}
                        </div>
                        <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                        
                        <div className="d-flex w-100 justify-content-center align-items-center mx-2">
                            <i style={{fontSize: '1.2rem'}} className="bi bi-funnel"></i>
                            <h6 className="m-0 ms-2">Filter By</h6>
                        </div>
                        <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                        <div className="d-flex w-100 justify-content-center align-items-center">
                            <h6 className="m-0">A-Z</h6>
                        </div>
                    </div>

                    <Button.Blue>Add New Faculty</Button.Blue>
                </SummaryCard>

                {loading && facultyMembers.length === 0 ? (
                    <Box sx={{ gridColumn: 'span 5', display: 'flex', justifyContent: 'center', py: 5 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {displayItemAs === 'grid' ? (
                            filteredData?.map((entry) => (
                                <ProfileCard 
                                    faculty_id={entry.faculty_id}
                                    key={entry.faculty_id} 
                                    name={entry.name} 
                                    description={`${entry.department_abbrev} - ${entry.department_name}`} 
                                />
                            ))
                        ) : (
                            <SummaryCard expandOnHover={false} hasCard={true} className="d-flex flex-column p-4" colStartEnd={['1', '6']} rowStartEnd={['3', '6']}>
                                <BookingTable header={headers} data={filteredData}/>
                            </SummaryCard>
                        )}
                    </>
                )}
            </GridContainer>
        </>
    );
}