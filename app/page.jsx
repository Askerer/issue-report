'use client';
import { useState, useEffect } from 'react';

export default function Home() {
    const [issues, setIssues] = useState([]);
    const [formLoading, setFormLoading] = useState(false);
    const [resolveModal, setResolveModal] = useState({ open: false, id: null });
    const [resolving, setResolving] = useState(false);

    // Filters and Pagination states
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterSite, setFilterSite] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [todayDate, setTodayDate] = useState('');

    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        setTodayDate(today);
        fetchIssues();
    }, []);

    const fetchIssues = async () => {
        try {
            const res = await fetch('/api/issues');
            const data = await res.json();
            if (data.data) {
                setIssues(data.data);
            }
        } catch (err) {
            console.error('Error fetching issues:', err);
        }
    };

    const handleReportSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());

        try {
            const res = await fetch('/api/issues', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                e.target.reset();
                document.getElementById('report_date').value = todayDate;
                fetchIssues();
            } else {
                alert('Failed to submit issue');
            }
        } catch (error) {
            console.error('Error submitting issue:', error);
            alert('Error submitting issue');
        } finally {
            setFormLoading(false);
        }
    };

    const handleResolveSubmit = async (e) => {
        e.preventDefault();
        setResolving(true);
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        const id = resolveModal.id;

        try {
            const res = await fetch(`/api/issues/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                setResolveModal({ open: false, id: null });
                fetchIssues();
            } else {
                alert('Failed to resolve issue');
            }
        } catch (error) {
            console.error('Error resolving issue:', error);
            alert('Error resolving issue');
        } finally {
            setResolving(false);
        }
    };

    // Filter computation
    const filteredIssues = issues.filter(issue => {
        const matchStatus = filterStatus === 'All' || issue.status === filterStatus;
        const matchSite = filterSite === 'All' || issue.site === filterSite;
        return matchStatus && matchSite;
    });

    // Pagination computation
    const totalPages = Math.ceil(filteredIssues.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedIssues = filteredIssues.slice(startIndex, startIndex + itemsPerPage);

    // Reset pagination when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [filterStatus, filterSite]);

    return (
        <div className="container">
            <header>
                <h1>Issue Reporting System</h1>
                <p>Report and track your field issues efficiently.</p>
            </header>

            <section className="form-section">
                <h2>Report a New Issue</h2>
                <form id="issueForm" onSubmit={handleReportSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="site">Site</label>
                            <select id="site" name="site" required defaultValue="">
                                <option value="" disabled>Select Site...</option>
                                <option value="12A">12A</option>
                                <option value="12X">12X</option>
                                <option value="12I">12I</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="issue_type">Issue Type</label>
                            <select id="issue_type" name="issue_type" required defaultValue="">
                                <option value="" disabled>Select Issue Type...</option>
                                <option value="bug">bug</option>
                                <option value="CIP">CIP</option>
                                <option value="New">New</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="reporter">Reporter</label>
                            <input type="text" id="reporter" name="reporter" placeholder="Enter your name" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="report_date">Report Date</label>
                            <input type="date" id="report_date" name="report_date" required defaultValue={todayDate} />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Issue Description</label>
                        <textarea id="description" name="description" rows="5" placeholder="Describe the issue in detail" required></textarea>
                    </div>

                    <button type="submit" className="primary-btn" disabled={formLoading}>
                        {formLoading ? 'Submitting...' : 'Submit Issue'}
                    </button>
                </form>
            </section>

            <section className="issues-list-section">
                <h2>Current Issues</h2>

                <div className="form-row" style={{ marginBottom: '1.5rem' }}>
                    <div className="form-group">
                        <label htmlFor="filterStatus">Filter by Status</label>
                        <select id="filterStatus" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                            <option value="All">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="Resolved">Resolved</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="filterSite">Filter by Site</label>
                        <select id="filterSite" value={filterSite} onChange={(e) => setFilterSite(e.target.value)}>
                            <option value="All">All Sites</option>
                            <option value="12A">12A</option>
                            <option value="12X">12X</option>
                            <option value="12I">12I</option>
                        </select>
                    </div>
                </div>

                <div className="issues-container">
                    {paginatedIssues.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
                            No issues found matching your criteria.
                        </p>
                    ) : paginatedIssues.map(issue => {
                        const isResolved = issue.status === 'Resolved';
                        return (
                            <div className="issue-card" key={issue.id}>
                                <div className="issue-header">
                                    <div className="badges-group">
                                        <span className="badge site">Site: {issue.site}</span>
                                        <span className="badge type">Type: {issue.issue_type}</span>
                                    </div>
                                    <span className={`badge status-${issue.status.toLowerCase()}`}>{issue.status}</span>
                                </div>
                                <div className="issue-desc">
                                    {issue.description}
                                </div>
                                <div className="issue-meta">
                                    <span><strong>Reporter:</strong> {issue.reporter}</span>
                                    <span><strong>Report Date:</strong> {issue.report_date}</span>
                                </div>

                                {isResolved && (
                                    <div className="resolution-box">
                                        <p><strong>Resolved By:</strong> {issue.resolver}</p>
                                        <p><strong>Date:</strong> {issue.resolution_date}</p>
                                        <p><strong>Method:</strong> <br />{issue.resolution_method}</p>
                                    </div>
                                )}

                                {!isResolved && (
                                    <div className="issue-footer">
                                        <button className="resolve-btn-small" onClick={() => setResolveModal({ open: true, id: issue.id })}>
                                            Mark as Resolved
                                        </button>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                {totalPages > 1 && (
                    <div className="pagination" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
                        <button
                            className="resolve-btn-small"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        >
                            Previous
                        </button>
                        <span style={{ color: 'var(--text-secondary)' }}>Page {currentPage} of {totalPages}</span>
                        <button
                            className="resolve-btn-small"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        >
                            Next
                        </button>
                    </div>
                )}
            </section>

            {resolveModal.open && (
                <div className="modal" onClick={(e) => {
                    if (e.target.className === 'modal') setResolveModal({ open: false, id: null });
                }}>
                    <div className="modal-content">
                        <span className="close-btn" onClick={() => setResolveModal({ open: false, id: null })}>&times;</span>
                        <h2 className="modal-title">Resolve Issue</h2>
                        <form id="resolveForm" onSubmit={handleResolveSubmit}>
                            <div className="form-group">
                                <label htmlFor="resolver">Resolver Name</label>
                                <input type="text" id="resolver" name="resolver" placeholder="Enter your name" required />
                            </div>

                            <div className="form-group">
                                <label htmlFor="resolution_date">Resolution Date</label>
                                <input type="date" id="resolution_date" name="resolution_date" required defaultValue={todayDate} />
                            </div>

                            <div className="form-group">
                                <label htmlFor="resolution_method">Resolution Method</label>
                                <textarea id="resolution_method" name="resolution_method" rows="4" placeholder="Describe how the issue was resolved" required></textarea>
                            </div>

                            <button type="submit" className="resolved-btn" disabled={resolving}>
                                {resolving ? 'Resolving...' : 'Mark as Resolved'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
