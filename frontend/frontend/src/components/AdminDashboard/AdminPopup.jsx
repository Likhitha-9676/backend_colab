import React from 'react';

const AdminPopup = ({ popup, setPopup }) => {
  if (!popup.isOpen) return null;
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="glass-card" style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', padding: '2rem', maxWidth: '400px', width: '90%', textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
        <h3 style={{ color: popup.type === 'error' ? '#ef4444' : '#f8fafc', fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 700 }}>
          {popup.type === 'error' ? 'Error' : 'Confirm Action'}
        </h3>
        <p style={{ color: '#94a3b8', marginBottom: '2rem', lineHeight: '1.5' }}>{popup.message}</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          {popup.type === 'confirm' && (
            <button 
              className="btn" 
              style={{ background: '#ef4444', color: 'white' }} 
              onClick={popup.onConfirm}
            >
              Yes, Delete
            </button>
          )}
          <button 
            className="btn btn-outline" 
            style={{ background: 'transparent', border: '1px solid var(--border)', color: '#e2e8f0' }} 
            onClick={() => setPopup({ isOpen: false, type: '', message: '', onConfirm: null })}
          >
            {popup.type === 'confirm' ? 'Cancel' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPopup;
