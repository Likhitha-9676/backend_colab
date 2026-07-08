import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus } from 'lucide-react';
import JobFormModal from '../careers/JobFormModal';
import './AdminDashboard.css';
import './AdminCareers.css';

const API_BASE = 'https://brillon-webiste-1.onrender.com';

export default function AdminCareersPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState({ open: false, job: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterType]);

  const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get(`${API_BASE}/jobs/all`, config);
      setJobs(res.data.jobs || []);
    } catch {
      setError('Failed to load jobs. Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async (data, id) => {
    try {
      if (id) {
        await axios.put(`${API_BASE}/jobs/${id}`, data, config);
        showToast('Job updated!');
      } else {
        await axios.post(`${API_BASE}/jobs`, data, config);
        showToast('Job created!');
      }
      setModal({ open: false, job: null });
      fetchJobs();
    } catch (err) {
      showToast(err.response?.data?.message || 'Something went wrong.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/jobs/${id}`, config);
      setDeleteConfirm(null);
      showToast('Job deleted.');
      fetchJobs();
    } catch {
      showToast('Failed to delete job.', 'error');
    }
  };

  const sortedAndFiltered = jobs
    .filter(j => {
      const matchType = filterType === 'All' || j.type === filterType;
      const matchSearch =
        j.title?.toLowerCase().includes(search.toLowerCase()) ||
        j.department?.toLowerCase().includes(search.toLowerCase()) ||
        j.location?.toLowerCase().includes(search.toLowerCase());
      return matchType && matchSearch;
    })
    .sort((a, b) => new Date(b.createdAt || b.updatedAt || Date.now()) - new Date(a.createdAt || a.updatedAt || Date.now()));

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentJobs = sortedAndFiltered.slice(indexOfFirstItem, indexOfLastItem);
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

  const typeBadge = (type) => (
    <span className={`type-badge ${type === 'Full-time' ? 'fulltime' : 'intern'}`}>{type}</span>
  );

  const activeBadge = (active) => (
    <span className={`active-badge ${active ? 'live' : 'off'}`}>{active ? 'Live' : 'Hidden'}</span>
  );

  return (
    <main className="admin-main">
      <header className="admin-topbar">
        <div>
          <h1 className="admin-title">Careers</h1>
          <p className="admin-subtitle">Manage job listings shown on the Careers page</p>
        </div>
        <button className="btn-add" onClick={() => setModal({ open: true, job: null })}>
          <Plus size={18} /> Add Job
        </button>
      </header>

      {/* Stats */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div>
            <div className="stat-value">{jobs.length}</div>
            <div className="stat-label">Total Listings</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div>
            <div className="stat-value">{jobs.filter(j => j.type === 'Full-time').length}</div>
            <div className="stat-label">Full-time</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div>
            <div className="stat-value">{jobs.filter(j => j.type === 'Internship').length}</div>
            <div className="stat-label">Internships</div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-card" style={{ overflowX: 'auto' }}>
        <div className="table-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <span className="table-title">All Job Listings</span>
          <div className="careers-filters">
            <div className="filter-tabs">
              {['All', 'Full-time', 'Internship'].map(t => (
                <button
                  key={t}
                  className={`filter-tab ${filterType === t ? 'active' : ''}`}
                  onClick={() => setFilterType(t)}
                >{t}</button>
              ))}
            </div>
            <input
              type="text"
              className="reg-search"
              placeholder="Search title, dept…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <span className="table-count">{sortedAndFiltered.length}</span>
          </div>
        </div>

        {loading && <div className="admin-loading"><div className="admin-spinner" /> Loading…</div>}
        {error && <div className="admin-error">{error}</div>}

        {!loading && !error && (
          <div className="table-wrap">
            <table className="events-table">
              <thead>
                <tr>
                  <th>#</th><th>Title</th><th>Department</th><th>Location</th>
                  <th>Type</th><th>Level</th><th>Salary</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentJobs.length === 0 && (
                  <tr><td colSpan="9" className="empty-row">No jobs match your filters.</td></tr>
                )}
                {currentJobs.map((j, idx) => (
                  <tr key={j._id}>
                    <td style={{ color: '#4b5680', fontSize: '13px' }}>{indexOfFirstItem + idx + 1}</td>
                    <td style={{ fontWeight: 600, color: '#e2e8f0' }}>{j.title}</td>
                    <td><span style={{ color: '#3b82f6', fontSize: '12px', fontWeight: 700, letterSpacing: '0.05em' }}>{j.department}</span></td>
                    <td style={{ color: '#94a3b8' }}>{j.location}</td>
                    <td>{typeBadge(j.type)}</td>
                    <td style={{ color: '#64748b', fontSize: '13px' }}>{j.level || '—'}</td>
                    <td style={{ color: '#22d3ee', fontWeight: 700, fontSize: '13px' }}>{j.salary || '—'}</td>
                    <td>{activeBadge(j.isActive)}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-edit" onClick={() => setModal({ open: true, job: j })}>Edit</button>
                        <button className="btn-delete" onClick={() => setDeleteConfirm(j)}>Delete</button>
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

      {/* Modal */}
      {modal.open && (
        <JobFormModal job={modal.job} onSave={handleSave} onClose={() => setModal({ open: false, job: null })} />
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-box">
            <h3>Delete Job</h3>
            <p>Remove <strong>{deleteConfirm.title}</strong> from listings?</p>
            <div className="confirm-actions">
              <button onClick={() => setDeleteConfirm(null)} style={{ background: 'transparent', border: '1px solid #334155' }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm._id)} style={{ background: '#ef4444', color: 'white', border: 'none' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>}
    </main>
  );
}
