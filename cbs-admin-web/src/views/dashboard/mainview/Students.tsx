import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { SearchBar } from "../../../components/SearchBar";
import { ProfileCard } from "../../../components/cards/ProfileCard";
import { BookingTable } from "../../../components/table/Table";
import { useFetchStudents } from "../../../hooks/api/useFetchStudents";

export const Student = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [displayItemAs, setDisplayItemAs] = useState<'list' | 'grid'>('list');
    
    // Adding order state to keep track of sorting direction
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    
    const { fetch, students, headers, loading, hasMore, lastPage } = useFetchStudents();
    
    useEffect(() => { fetch(1); }, []);
    // --- Filter & Sort Logic ---
    const processedData = useMemo(() => {
        // 1. Start with a copy to avoid mutating the original students array
        let data = [...students];

        // 2. Simple but robust search filter
        const query = searchQuery.trim().toLowerCase();
        if (query) {
            data = data.filter(s => {
                // Safely join fields and handle potential null/undefined values
                const searchableString = [
                    s.first_name,
                    s.last_name,
                    s.course_abbrev,
                    s.department_abbrev
                ].join(' ').toLowerCase();

                return searchableString.includes(query);
            });
        }

        // 3. Sort by Student Name
        data.sort((a, b) => {
            const nameA = `${a.last_name} ${a.first_name}`.toLowerCase();
            const nameB = `${b.last_name} ${b.first_name}`.toLowerCase();
            
            return order === 'asc' 
                ? nameA.localeCompare(nameB) 
                : nameB.localeCompare(nameA);
        });

        return data;
    }, [students, searchQuery, order]);

    const loadNextPage = useCallback(async (pageNum: number) => {
        const results = await fetch(pageNum);
        
        // Deep fetch logic for search
        if (searchQuery.trim() && hasMore) {
            const regex = new RegExp(searchQuery, 'i');
            const matchesInNewItems = results.some(s => 
                `${s.first_name} ${s.last_name} ${s.course_abbrev}`.match(regex)
            );
            
            if (!matchesInNewItems) {
                loadNextPage(pageNum + 1);
            }
        }
    }, [fetch, hasMore, searchQuery]);

    const observer = useRef<IntersectionObserver | null>(null);
    const lastElementRef = useCallback((node: HTMLDivElement) => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                loadNextPage(lastPage + 1);
            }
        });

        if (node) observer.current.observe(node);
    }, [loading, hasMore, lastPage, loadNextPage]);

    return (
        <GridContainer nCol={5}>
            <SummaryCard expandOnHover colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-between" hasCard={false}>
                <h3 className="m-0 text-primary">Students</h3>
                <SearchBar setValue={setSearchQuery} placeholder="Search names or programs..."/>
            </SummaryCard>

            <SummaryCard height="48px" hasCard={false} colStartEnd={['1', '6']} expandOnHover={false} className="d-flex flex-row justify-content-between">
                <div className='d-flex justify-content-center align-items-center h-100 w-25' style={{border: '0.25px solid lightgray', backgroundColor: 'var(--secondary-color)', borderRadius: '12px', cursor: 'pointer'}}>
                    <div className="d-flex w-100 justify-content-center align-items-center " onClick={() => setDisplayItemAs(prev => prev === 'list' ? 'grid' : 'list')}>
                        {displayItemAs === 'grid' ? <i className="bi bi-grid"></i> : <i className="bi bi-list-ul"></i>}
                    </div>
                    <div className="h-100" style={{borderLeft: '0.25px solid lightgray'}}></div>
                    <div 
                        className="d-flex w-100 justify-content-center align-items-center" 
                        onClick={() => setOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                    >
                        <h6 className="m-0 text">{order === 'asc' ? 'A-Z' : 'Z-A'}</h6>
                    </div>
                </div>
            </SummaryCard>

            {displayItemAs === 'grid' ? (
                processedData.map((entry) => (
                    <ProfileCard 
                        key={entry.student_id} 
                        name={entry.name} 
                        description={`${entry.course_abbrev} - ${entry.year_level} Year`} 
                    />
                ))
            ) : (
                <SummaryCard hasCard expandOnHover colStartEnd={['1', '6']} className="p-4">
                    <BookingTable header={headers} data={processedData}/>
                </SummaryCard>
            )}

            <div ref={lastElementRef} style={{ gridColumn: '1 / 6', minHeight: '100px' }} className="d-flex flex-column align-items-center justify-content-center">
                {loading && <div className="spinner-border text-primary"></div>}
                {!hasMore && students.length > 0 && <small className="text-muted">End of Database</small>}
                {searchQuery && processedData.length === 0 && !loading && hasMore && (
                    <small className="text-muted">Searching deeper into database...</small>
                )}
            </div>
        </GridContainer>
    );
};