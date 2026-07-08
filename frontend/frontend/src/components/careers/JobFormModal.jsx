import React, { useState, useEffect } from 'react';

export default function JobFormModal({ job, onSave, onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    location: '',
    type: 'Full-time',
    level: '',
    salary: '',
    isActive: true
  });

  useEffect(() => {
    if (job) setFormData(job);
  }, [job]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData, job?._id);
  };

  return (
    <div className="confirm-overlay" style={{ zIndex: 9999 }}>
      <div className="confirm-box" style={{ width: '450px', padding: '24px' }}>
        <h3 style={{ marginBottom: '16px' }}>{job ? 'Edit Job' : 'Add Job'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>Title</label>
            <input name="title" className="reg-search" style={{ width: '100%', marginBottom: 0 }} value={formData.title} onChange={handleChange} required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>Department</label>
            <input name="department" className="reg-search" style={{ width: '100%', marginBottom: 0 }} value={formData.department} onChange={handleChange} required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>Location</label>
            <input name="location" className="reg-search" style={{ width: '100%', marginBottom: 0 }} value={formData.location} onChange={handleChange} required />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>Type</label>
              <select name="type" className="reg-search" style={{ width: '100%', marginBottom: 0 }} value={formData.type} onChange={handleChange}>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>Level</label>
              <input name="level" className="reg-search" style={{ width: '100%', marginBottom: 0 }} value={formData.level} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>Salary</label>
            <input name="salary" className="reg-search" style={{ width: '100%', marginBottom: 0 }} value={formData.salary} onChange={handleChange} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
            <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleChange} />
            <label htmlFor="isActive" style={{ fontSize: '14px', color: '#f8fafc' }}>Active (Visible to users)</label>
          </div>
          <div className="confirm-actions" style={{ marginTop: '16px' }}>
            <button type="button" onClick={onClose} style={{ background: 'transparent', border: '1px solid #334155' }}>Cancel</button>
            <button type="submit" style={{ background: '#3b82f6', color: 'white', border: 'none' }}>Save Job</button>
          </div>
        </form>
      </div>
    </div>
  );
}
