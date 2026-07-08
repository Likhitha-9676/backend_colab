import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';
import './AdminCareers.css';
import './AdminApplications.css';

const API_BASE = 'https://brillon-webiste-1.onrender.com';

export default function AdminApplicationsPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [viewApplication, setViewApplication] = useState(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get(`${API_BASE}/apply-job`, config);
      setApplications(res.data.applications || []);
    } catch {
      setError('Failed to load applications. Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAction = async (id, actionType) => {
    try {
      setActionLoading(true);
      await axios.put(`${API_BASE}/apply-job/${id}/${actionType}`, {}, config);
      showToast(`Application ${actionType}ed successfully.`);
      fetchApplications();
      if (viewApplication && viewApplication._id === id) {
        setViewApplication({ ...viewApplication, status: actionType === 'accept' ? 'Accepted' : 'Rejected' });
      }
    } catch {
      showToast(`Failed to ${actionType} application.`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (str) => {
    if (!str) return '—';
    return new Date(str).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  };

  const sortedAndFiltered = applications
    .filter(a =>
      a.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.email?.toLowerCase().includes(search.toLowerCase()) ||
      a.jobTitle?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now()));

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentApps = sortedAndFiltered.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedAndFiltered.length / itemsPerPage);

  const renderPagination = (total, current, setCurrent) => {
    if (total <= 1) return null;
    return (
      <div className="pagination-container" style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '24px', paddingBottom: '12px' }}>
        <button onClick={() => setCurrent(p => Math.max(1, p - 1))} disabled={current === 1} style={{ padding: '6px 14px', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-main)', cursor: current === 1 ? 'not-allowed' : 'pointer', fontWeight: 600 }}>Prev</button>
        {Array.from({ length: total }, (_, i) => i + 1).map(page => (
          <button key={page} onClick={() => setCurrent(page)} style={{ padding: '6px 14px', borderRadius: '6px', background: current === page ? 'var(--accent-color, #6366f1)' : 'var(--bg-primary)', border: '1px solid var(--border-color)', color: current === page ? 'white' : 'var(--text-main)', cursor: 'pointer', fontWeight: 600 }}>{page}</button>
        ))}
        <button onClick={() => setCurrent(p => Math.min(total, p + 1))} disabled={current === total} style={{ padding: '6px 14px', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-main)', cursor: current === total ? 'not-allowed' : 'pointer', fontWeight: 600 }}>Next</button>
      </div>
    );
  };

  return (
    <main className="admin-main">
      <header className="admin-topbar">
        <div>
          <h1 className="admin-title">Job Applications</h1>
          <p className="admin-subtitle">All applications submitted from the Careers page</p>
        </div>
      </header>

      {/* Stats */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div>
            <div className="stat-value">{applications.length}</div>
            <div className="stat-label">Total Applications</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div>
            <div className="stat-value">
              {new Set(applications.map(a => a.email)).size}
            </div>
            <div className="stat-label">Unique Applicants</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div>
            <div className="stat-value">
              {new Set(applications.map(a => a.jobTitle)).size}
            </div>
            <div className="stat-label">Roles Applied</div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <span className="table-title">All Applications</span>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <input
              type="text"
              className="reg-search"
              placeholder="Search name, email, role…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <span className="table-count">{sortedAndFiltered.length}</span>
          </div>
        </div>

        {loading && (
          <div className="admin-loading"><div className="admin-spinner" /> Loading…</div>
        )}
        {error && <div className="admin-error">{error}</div>}

        {!loading && !error && (
          <div className="table-wrap">
            <table className="events-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Applicant</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role Applied</th>
                  <th>Message</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentApps.length === 0 && (
                  <tr><td colSpan="9" className="empty-row">No applications found.</td></tr>
                )}
                {currentApps.map((a, idx) => (
                  <tr key={a._id}>
                    <td style={{ color: '#4b5680', fontSize: '13px' }}>{indexOfFirstItem + idx + 1}</td>
                    <td style={{ fontWeight: 600, color: '#e2e8f0' }}>{a.name}</td>
                    <td>
                      <a href={`mailto:${a.email}`} className="app-email-link">{a.email}</a>
                    </td>
                    <td style={{ color: '#94a3b8' }}>{a.phone}</td>
                    <td>
                      <span className="app-role-badge">{a.jobTitle}</span>
                    </td>
                    <td className="app-message-cell">
                      {a.message ? (
                        <span title={a.message}>
                          {a.message.length > 60 ? a.message.slice(0, 60) + '…' : a.message}
                        </span>
                      ) : (
                        <span style={{ color: '#334155' }}>—</span>
                      )}
                    </td>
                    <td style={{ color: '#64748b', fontSize: '13px' }}>{formatDate(a.createdAt)}</td>
                    <td>
                      <span className={`status-badge status-${a.status || 'Pending'}`}>
                        {a.status || 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-view" onClick={() => setViewApplication(a)}>
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Pagination rendering */}
        {!loading && !error && renderPagination(totalPages, currentPage, setCurrentPage)}
      </div>

      {/* View Application Modal */}
      {viewApplication && (
        <div className="confirm-overlay" onClick={() => setViewApplication(null)}>
          <div className="confirm-box" style={{ maxWidth: '500px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: '4px' }}>Application Details</h3>
            <p style={{ margin: 0, color: '#64748b', fontSize: '13px' }}>
              Submitted on {formatDate(viewApplication.createdAt)}
            </p>

            <div className="app-details-grid">
              <span className="app-details-label">Name</span>
              <span>{viewApplication.name}</span>

              <span className="app-details-label">Email</span>
              <a href={`mailto:${viewApplication.email}`} className="app-email-link">{viewApplication.email}</a>

              <span className="app-details-label">Phone</span>
              <span>{viewApplication.phone}</span>

              <span className="app-details-label">Role Applied</span>
              <span className="app-role-badge" style={{ justifySelf: 'start' }}>{viewApplication.jobTitle}</span>

              <span className="app-details-label">Status</span>
              <span className={`status-badge status-${viewApplication.status || 'Pending'}`} style={{ justifySelf: 'start' }}>
                {viewApplication.status || 'Pending'}
              </span>

              <span className="app-details-label">Message</span>
              <span style={{ whiteSpace: 'pre-wrap' }}>
                {viewApplication.message || '—'}
              </span>
            </div>

            <div className="modal-actions">
              <button 
                className="btn-close" 
                onClick={() => setViewApplication(null)}
              >
                Close
              </button>
              <button 
                className="btn-reject" 
                onClick={() => handleAction(viewApplication._id, 'reject')}
                disabled={actionLoading || (viewApplication.status !== 'Pending' && viewApplication.status !== undefined)}
              >
                ❌ Reject
              </button>
              <button 
                className="btn-accept" 
                onClick={() => handleAction(viewApplication._id, 'accept')}
                disabled={actionLoading || (viewApplication.status !== 'Pending' && viewApplication.status !== undefined)}
              >
                ✅ Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>}
    </main>
  );
}
