import { useEffect, useState, useMemo, useRef } from "react";
import { SummaryCard } from "../../../components/cards/SummaryCard";
import { GridContainer } from "../../../components/grid/GridContainer";
import { BookingTable } from "../../../components/table/Table";
import { useFetchBookings } from "../../../hooks/api/useFetchBookings";

export const Bookings = () => {
    const [searchRegEx, setSearchRegEx] = useState('');
    const [filterBy, setFilterBy] = useState<'name' | 'date_added'>('name');
    const [order, setOrder] = useState<'asc' | 'desc'>('asc');
    
    // Destructure all pagination controls from your hook
    const { bookings, headers, fetch, loading, hasMore, lastPage } = useFetchBookings();
    
    // Reference for the sentinel element at the bottom of the table
    const loaderRef = useRef<HTMLDivElement>(null);

    // Initial Fetch (Page 1)
    useEffect(() => {
        fetch(1);
    }, []);

    // Infinite Scroll Logic
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            const target = entries[0];
            // If the loader div is visible, we aren't already loading, 
            // and there's more data, fetch the next page.
            if (target.isIntersecting && hasMore && !loading && lastPage > 0) {
                fetch(lastPage + 1);
            }
        }, { threshold: 0.1 });

        const currentLoader = loaderRef.current;
        if (currentLoader) observer.observe(currentLoader);

        return () => {
            if (currentLoader) observer.unobserve(currentLoader);
        };
    }, [lastPage, hasMore, loading, fetch]);

    // Reimplemented Filter and Sort Logic
    const filteredData = useMemo(() => {
        if (!bookings) return [];

        let data = [...bookings];

        // Regex Search
        if (searchRegEx.trim() !== '') {
            try {
                const regex = new RegExp(searchRegEx, 'i');
                data = data.filter(item => 
                    regex.test(item.student_name) || 
                    regex.test(item.faculty_name) || 
                    regex.test(item.topic)
                );
            } catch (e) {
                const searchLower = searchRegEx.toLowerCase();
                data = data.filter(item => 
                    item.student_name.toLowerCase().includes(searchLower) ||
                    item.faculty_name.toLowerCase().includes(searchLower)
                );
            }
        }

        // Sorting
        data.sort((a, b) => {
            let comparison = 0;
            if (filterBy === 'name') {
                comparison = a.student_name.localeCompare(b.student_name);
            } else {
                comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
            }
            return order === 'asc' ? comparison : -comparison;
        });

        return data;
    }, [bookings, searchRegEx, filterBy, order]);

    return (
        <GridContainer nCol={5}>
            <SummaryCard expandOnHover={false} height="48px" hasCard={false} colStartEnd={['1', '6']} className="d-flex align-items-center justify-content-between">
                <h3 className="m-0 text-primary">Bookings</h3>

                <div className="d-flex align-items-center w-50 justify-content-end">
                    <div className="me-3 position-relative w-50">
                        <input 
                            type="text" 
                            className="form-control form-control-sm ps-4" 
                            placeholder="Search (Names)..."
                            value={searchRegEx}
                            onChange={(e) => setSearchRegEx(e.target.value)}
                            style={{ borderRadius: '24px', height: '42px' }}
                        />
                        <i className="bi bi-search position-absolute" style={{ left: '10px', top: '12px', fontSize: '0.8rem' }}></i>
                    </div>

                    <div className='d-flex justify-content-center align-items-center' style={{ border: '0.25px solid lightgray', backgroundColor: 'var(--secondary-color)', borderRadius: '12px', cursor: 'pointer', height: '38px' }}>
                        <div className="d-flex align-items-center mx-2" onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}>
                            <i className={`bi bi-sort-alpha-${order === 'asc' ? 'down' : 'up'}`}></i>
                            <h6 className="m-0 ms-2">{order === 'asc' ? 'A-Z' : 'Z-A'}</h6>
                        </div>
                        <div className="h-100" style={{ borderLeft: '0.25px solid lightgray' }}></div>
                        <div className="d-flex align-items-center px-2" onClick={() => setFilterBy(filterBy === 'name' ? 'date_added' : 'name')}>
                            <h6 className="m-0 text">{filterBy === 'name' ? 'Name' : 'Date'}</h6>
                            <i className="bi bi-chevron-compact-down ms-1"></i>
                        </div>
                    </div>
                </div>
            </SummaryCard>

            <SummaryCard expandOnHover={false} hasCard={true} className="p-4" colStartEnd={['1', '6']} rowStartEnd={['3', '6']}>
                {/* Scrollable container is key for the observer to trigger correctly */}
                <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                    <BookingTable className="mt-4" header={headers} data={filteredData}/>
                    
                    {/* The Sentinel: Loading spinner triggers fetch when visible */}
                    <div ref={loaderRef} className="py-3 text-center">
                        {loading && (
                            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                        )}
                        {!hasMore && bookings.length > 0 && (
                            <small className="text-muted">No more bookings to load.</small>
                        )}
                    </div>
                </div>
            </SummaryCard>
        </GridContainer>
    );
};