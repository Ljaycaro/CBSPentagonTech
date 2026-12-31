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
import { AddFacultyModal } from "./AddFacultyModal";

export const Faculty = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>(localStorage.getItem('facultyDisplay') === 'grid' ? 'grid' : 'list');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    
    const [showAddForm, setShowAddForm] = useState(false);
    
    const { fetch, facultyMembers, headers, loading } = useFetchFaculty();
    const mainViewContext = useContext(MainViewContext);

    const toggleDisplayItem = () => {
        const next = displayItemAs === 'list' ? 'grid' : 'list';
        localStorage.setItem('facultyDisplay', next);
        setDisplayItemAs(next);
    }

    useEffect(() => { fetch(1); }, []);

    const processedData = useMemo(() => {
        let data = [...facultyMembers];

        // 1. Assign Click Handlers
        data.forEach(f => {
            f.onClick = () => {
                mainViewContext.setMainView(<FacultyMember faculty_id={f.faculty_id} />);
            }
        });
        
        // 2. Filter
        const query = searchQuery.trim().toLowerCase();
        if (query) {
            data = data.filter((f) => 
                f.name.toLowerCase().includes(query) || 
                f.department_abbrev.toLowerCase().includes(query)
            );
        }

        // 3. Sort
        data.sort((a, b) => {
            const nameA = a.name.toLowerCase();
            const nameB = b.name.toLowerCase();
            return order === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
        });

        return data;
    }, [searchQuery, facultyMembers, order, mainViewContext]);

    return (
        <GridContainer nCol={5}>
            <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-between">
                <h3 className="m-0 text-primary">Faculty</h3>
                <SearchBar setValue={setSearchQuery} placeholder="Search Faculty"/>
            </SummaryCard>

            <SummaryCard height="48px" hasCard={false} colStartEnd={['1', '6']} expandOnHover={false} className="d-flex flex-row justify-content-between">
                <div className='d-flex justify-content-center align-items-center h-100 w-25' style={{border: '0.25px solid lightgray', backgroundColor: 'var(--secondary-color)', borderRadius: '12px', cursor: 'pointer'}}>
                    <div className="d-flex w-100 justify-content-center align-items-center " onClick={toggleDisplayItem}>
                        {displayItemAs === 'grid' ? <i className="bi bi-grid"></i> : <i className="bi bi-list-ul"></i>}
                    </div>
                    <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                    <div className="d-flex w-100 justify-content-center align-items-center" onClick={() => setOrder(prev => prev === 'asc' ? 'desc' : 'asc')}>
                        <h6 className="m-0">{order === 'asc' ? 'A-Z' : 'Z-A'}</h6>
                    </div>
                </div>
                <Button.Blue onClick={() => setShowAddForm(true)}>Add New Faculty</Button.Blue>
            </SummaryCard>

            {loading && facultyMembers.length === 0 ? (
                <Box sx={{ gridColumn: 'span 5', display: 'flex', justifyContent: 'center', py: 5 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    {displayItemAs === 'grid' ? (
                        processedData.map((entry) => (
                            <ProfileCard 
                                key={entry.faculty_id}
                                faculty_id={entry.faculty_id}
                                name={entry.name} 
                                description={`${entry.department_abbrev} - ${entry.department_name}`} 
                                
                            />
                        ))
                    ) : (
                        <SummaryCard expandOnHover={false} hasCard={true} className="d-flex flex-column p-4" colStartEnd={['1', '6']}>
                            <BookingTable header={headers} data={processedData}/>
                        </SummaryCard>
                    )}
                </>
            )}

            {showAddForm && <AddFacultyModal onClose={() => setShowAddForm(false)} onCreated={() => fetch(1)} />}
        </GridContainer>
    );
}