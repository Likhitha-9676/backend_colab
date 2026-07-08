import React, { useState, useEffect } from 'react';
import { CalendarDays, Edit, Trash } from 'lucide-react';
import api from '../../api/apiClient';
import AdminPopup from './AdminPopup';

const AdminRegistrations = () => {
  const [registrationsList, setRegistrationsList] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  
  // Event Form states
  const [showEventForm, setShowEventForm] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventLocation, setNewEventLocation] = useState('');
  const [eventFormError, setEventFormError] = useState('');
  const [eventFormSuccess, setEventFormSuccess] = useState('');

  // Edit Registration States
  const [editingRegistrationId, setEditingRegistrationId] = useState(null);
  const [editRegistrationEventId, setEditRegistrationEventId] = useState('');
  
  const [popup, setPopup] = useState({ isOpen: false, type: '', message: '', onConfirm: null });

  useEffect(() => {
    fetchRegistrations();
    fetchEvents();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const res = await api.get('/admin/registrations');
      setRegistrationsList(res.data.data || []);
    } catch (err) { console.error(err); }
  };

  const fetchEvents = async () => {
    try {
      const res = await api.get('/admin/events');
      setEventsList(res.data.data || []);
    } catch (err) { console.error(err); }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setEventFormError('');
    setEventFormSuccess('');
    try {
      await api.post('/admin/events', {
        title: newEventTitle,
        description: newEventDescription,
        date: newEventDate,
        location: newEventLocation
      });
      setEventFormSuccess('Event created successfully!');
      setNewEventTitle('');
      setNewEventDescription('');
      setNewEventDate('');
      setNewEventLocation('');
      fetchEvents();
    } catch (err) {
      setEventFormError(err.response?.data?.error || 'Failed to create event');
    }
  };

  const handleUpdateRegistration = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/registrations/${editingRegistrationId}`, {
        eventId: editRegistrationEventId
      });
      setEditingRegistrationId(null);
      fetchRegistrations();
    } catch (err) {
      setPopup({ isOpen: true, type: 'error', message: err.response?.data?.error || 'Failed to update registration', onConfirm: null });
    }
  };

  const confirmDeleteRegistration = (id) => {
    setPopup({
      isOpen: true,
      type: 'confirm',
      message: 'Are you sure you want to delete this registration? This action cannot be undone.',
      onConfirm: () => executeDeleteRegistration(id)
    });
  };

  const executeDeleteRegistration = async (id) => {
    try {
      await api.delete(`/admin/registrations/${id}`);
      setPopup({ isOpen: false, type: '', message: '', onConfirm: null });
      fetchRegistrations();
    } catch (err) {
      setPopup({ isOpen: true, type: 'error', message: err.response?.data?.error || 'Failed to delete registration', onConfirm: null });
    }
  };

  // Pagination Logic
  const sortedRegistrations = [...registrationsList].sort((a, b) => new Date(b.registrationDate || b.registeredAt || 0) - new Date(a.registrationDate || a.registeredAt || 0));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRegistrations = sortedRegistrations.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedRegistrations.length / itemsPerPage);

  const renderDarkPagination = (total, current, setCurrent) => {
    if (total <= 1) return null;
    return (
      <div className="dark-pagination" style={{ paddingBottom: '1.5rem', marginTop: '1rem', borderTop: 'none' }}>
        <button onClick={() => setCurrent(p => Math.max(1, p - 1))} disabled={current === 1} className="dark-page-btn">Prev</button>
        {Array.from({ length: total }, (_, i) => i + 1).map(page => (
          <button key={page} onClick={() => setCurrent(page)} className={`dark-page-btn ${current === page ? 'active' : ''}`}>{page}</button>
        ))}
        <button onClick={() => setCurrent(p => Math.min(total, p + 1))} disabled={current === total} className="dark-page-btn">Next</button>
      </div>
    );
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>All Registrations</h2>
        {localStorage.getItem("adminRole") === "super_admin" && (
          <button 
            className="btn" 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            onClick={() => setShowEventForm(true)}
          >
            <CalendarDays size={16} />
            Create New Event
          </button>
        )}
      </div>
      <div className="admin-content">
        <div className="glass-card" style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.05)', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#64748b' }}>
                <th style={{ padding: '1rem' }}>User / Student</th>
                <th style={{ padding: '1rem' }}>Email</th>
                <th style={{ padding: '1rem' }}>Event / Title</th>
                <th style={{ padding: '1rem' }}>Date</th>
                {localStorage.getItem("adminRole") === "super_admin" && <th style={{ padding: '1rem' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {currentRegistrations.map(r => (
                <tr key={r._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#e2e8f0' }}>
                  <td style={{ padding: '1rem', fontWeight: '500' }}>{r.userId?.name || r.studentName || 'Unknown'}</td>
                  <td style={{ padding: '1rem', color: '#94a3b8' }}>{r.userId?.email || r.email || 'Unknown'}</td>
                  <td style={{ padding: '1rem' }}>{r.eventId?.title || r.eventId?.name || 'Unknown'}</td>
                  <td style={{ padding: '1rem' }}>{new Date(r.registrationDate || r.registeredAt).toLocaleDateString()}</td>
                  {localStorage.getItem("adminRole") === "super_admin" && (
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      <button 
                        style={{ background: 'transparent', border: 'none', color: '#38bdf8', cursor: 'pointer', padding: '0.25rem' }}
                        onClick={() => {
                          setEditingRegistrationId(r._id);
                          setEditRegistrationEventId(r.eventId?._id || '');
                        }}
                        title="Edit Registration"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}
                        onClick={() => confirmDeleteRegistration(r._id)}
                        title="Delete Registration"
                      >
                        <Trash size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {currentRegistrations.length === 0 && (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No registrations found</td></tr>
              )}
            </tbody>
          </table>
          {renderDarkPagination(totalPages, currentPage, setCurrentPage)}
        </div>
      </div>

      <AdminPopup popup={popup} setPopup={setPopup} />

      {/* Create Event Modal */}
      {showEventForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card" style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', padding: '2rem', maxWidth: '550px', width: '90%', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ color: '#f8fafc', fontSize: '1.5rem', margin: 0, fontWeight: 700 }}>Create New Event</h3>
              <button onClick={() => setShowEventForm(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.5rem' }}>&times;</button>
            </div>
            {eventFormError && <div style={{ color: '#ef4444', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>{eventFormError}</div>}
            {eventFormSuccess && <div style={{ color: 'var(--success)', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '4px' }}>{eventFormSuccess}</div>}
            <form onSubmit={handleCreateEvent} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Event Title</label>
                <input type="text" className="input-field" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} value={newEventTitle} onChange={e => setNewEventTitle(e.target.value)} required />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Event Date</label>
                  <input type="date" className="input-field" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} value={newEventDate} onChange={e => setNewEventDate(e.target.value)} required />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Location</label>
                  <input type="text" className="input-field" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} value={newEventLocation} onChange={e => setNewEventLocation(e.target.value)} required />
                </div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Description</label>
                <textarea className="input-field" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} rows="3" value={newEventDescription} onChange={e => setNewEventDescription(e.target.value)} required />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" style={{ background: 'transparent', border: '1px solid var(--border)', color: '#e2e8f0' }} onClick={() => setShowEventForm(false)}>Cancel</button>
                <button type="submit" className="btn">Create Event</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Registration Modal */}
      {editingRegistrationId && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card" style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', padding: '2rem', maxWidth: '450px', width: '90%', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ color: '#f8fafc', fontSize: '1.5rem', margin: 0, fontWeight: 700 }}>Edit Registration</h3>
              <button onClick={() => setEditingRegistrationId(null)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.5rem' }}>&times;</button>
            </div>
            <form onSubmit={handleUpdateRegistration} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Select Event</label>
                <select className="input-field" value={editRegistrationEventId} onChange={e => setEditRegistrationEventId(e.target.value)} style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} required>
                  <option value="" disabled>Select Event</option>
                  {Array.from(new Map(eventsList.map(evt => [evt.title || evt.name, evt])).values()).map(evt => (
                    <option key={evt._id} value={evt._id}>{evt.title || evt.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" style={{ background: 'transparent', border: '1px solid var(--border)', color: '#e2e8f0' }} onClick={() => setEditingRegistrationId(null)}>Cancel</button>
                <button type="submit" className="btn btn-success">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminRegistrations;
