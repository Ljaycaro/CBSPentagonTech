import { useEffect, useRef, useState, useCallback, useMemo, useContext } from "react";
import { SummaryCard } from "../../../../components/cards/SummaryCard";
import { GridContainer } from "../../../../components/grid/GridContainer";
import { SearchBar } from "../../../../components/SearchBar";
import { ProfileCard } from "../../../../components/cards/ProfileCard";
import { BookingTable } from "../../../../components/table/Table";
import { useFetchStudents } from "../../../../hooks/api/useFetchStudents";
import { StudentProfile } from "./StudentProfile";
import { MainViewContext } from "../../Dashboard";

export const Student = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>(localStorage.getItem('studentDisplay') === 'grid' ? 'grid' : 'list');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    
    const { fetch, students, headers, loading, hasMore, lastPage } = useFetchStudents();
    const mainViewContext = useContext(MainViewContext);
    
    useEffect(() => { fetch(1); }, []);

    const toggleDisplayItem = () => {
        const next = displayItemAs === 'list' ? 'grid' : 'list';
        localStorage.setItem('studentDisplay', next);
        setDisplayItemAs(next);
    }

    const processedData = useMemo(() => {
        let data = [...students];
        
        // 1. Assign Click Handlers
        data.forEach(f => {
            f.onClick = () => {
                mainViewContext.setMainView(<StudentProfile student_id={f.student_id} />);
            }
        });
        
        const query = searchQuery.trim().toLowerCase();
        if (query) {
            data = data.filter(s => {
                const searchableString = [s.first_name, s.last_name, s.course_abbrev, s.department_abbrev].join(' ').toLowerCase();
                return searchableString.includes(query);
            });
        }

        data.sort((a, b) => {
            const nameA = `${a.last_name} ${a.first_name}`.toLowerCase();
            const nameB = `${b.last_name} ${b.first_name}`.toLowerCase();
            return order === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
        });

        return data;
    }, [students, searchQuery, order]);

    const loadNextPage = useCallback(async (pageNum: number) => {
        const results = await fetch(pageNum);
        if (searchQuery.trim() && hasMore) {
            const regex = new RegExp(searchQuery, 'i');
            const matches = results.some(s => `${s.first_name} ${s.last_name} ${s.course_abbrev}`.match(regex));
            if (!matches) loadNextPage(pageNum + 1);
        }
    }, [fetch, hasMore, searchQuery]);

    const observer = useRef<IntersectionObserver | null>(null);
    const lastElementRef = useCallback((node: HTMLDivElement) => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) loadNextPage(lastPage + 1);
        });
        if (node) observer.current.observe(node);
    }, [loading, hasMore, lastPage, loadNextPage]);

    return (
        <GridContainer nCol={5}>
            <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-between">
                <h3 className="m-0 text-primary">Students</h3>
                <SearchBar setValue={setSearchQuery} placeholder="Search names or programs..."/>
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
            </SummaryCard>

            {displayItemAs === 'grid' ? (
                processedData.map((entry) => (
                    <ProfileCard 
                        key={entry.student_id} 
                        student_id={entry.student_id} 
                        name={entry.name} 
                        description={`${entry.course_abbrev} - ${entry.year_level} Year`} 
                    />
                ))
            ) : (
                <SummaryCard hasCard={true} expandOnHover={false} colStartEnd={['1', '6']} className="p-4">
                    <BookingTable header={headers} data={processedData}/>
                </SummaryCard>
            )}

            <div ref={lastElementRef} style={{ gridColumn: '1 / 6', minHeight: '100px' }} className="d-flex flex-column align-items-center justify-content-center">
                {loading && <div className="spinner-border text-primary"></div>}
                {!hasMore && students.length > 0 && <small className="text-muted">End of Database</small>}
            </div>
        </GridContainer>
    );
};