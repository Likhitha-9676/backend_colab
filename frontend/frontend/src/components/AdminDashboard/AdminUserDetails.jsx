import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api/apiClient";
import "./AdminDashboard.css"; // Reuse dashboard styles

const AdminUserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [user, setUser] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [events, setEvents] = useState([]);
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    fetchUserDetails();
    fetchUserEnrollments();
    fetchUserEvents();
  }, [id]);

  const fetchUserDetails = async () => {
    try {
      const res = await API.get(`/admin/users`);
      const usersData = Array.isArray(res.data) ? res.data : res.data.users || res.data.data || [];
      const currentUser = usersData.find(u => u._id === id);
      if (currentUser) {
        setUser(currentUser);
        setName(currentUser.name || currentUser.studentName || "");
        setEmail(currentUser.email || "");
        setRole(currentUser.role || "user");
      }
    } catch (err) {
      console.error("Failed to fetch user details", err);
    }
  };

  const fetchUserEnrollments = async () => {
    try {
      const res = await API.get(`/enrollments/user/${id}`);
      setEnrollments(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch user enrollments", err);
    }
  };

  const fetchUserEvents = async () => {
    try {
      const res = await API.get(`/admin/users/${id}/events`);
      setEvents(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch user events", err);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/admin/users/${id}`, { name, email, role });
      alert("User updated successfully");
      fetchUserDetails();
    } catch (error) {
      console.error(error);
      alert("Failed to update user");
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to completely terminate this user account?")) {
      try {
        await API.delete(`/admin/users/${id}`);
        alert("User deleted");
        navigate("/admin-dashboard");
      } catch (error) {
        console.error(error);
        alert("Failed to delete user");
      }
    }
  };

  if (!user) return <div className="admin-dashboard"><div className="main-content"><h2>Loading Profile...</h2></div></div>;

  return (
    <div className="admin-dashboard">
      <main className="main-content" style={{ margin: '0 auto', maxWidth: '1200px' }}>
        
        <header className="header-container" style={{ marginTop: '20px' }}>
          <div className="header-titles">
            <button className="btn" style={{ marginBottom: '10px' }} onClick={() => navigate("/admin-dashboard")}>← Back to Dashboard</button>
            <h1>User Profile node</h1>
            <p className="header-subtitle">Detailed account structure, enrollments, and live event registrations for ID: {user._id}</p>
          </div>
          {localStorage.getItem("adminRole") === "super_admin" && (
            <button className="card-delete-btn" onClick={handleDelete}>
              Terminate Account
            </button>
          )}
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', marginTop: '20px' }}>
          
          {/* PROFILE EDIT FORM */}
          <div className="admin-card" style={{ alignSelf: 'start' }}>
            <h2 className="admin-main-header">Account Configuration</h2>
            <form onSubmit={handleUpdate} className="admin-form">
              <div className="form-group">
                <label>Display Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required disabled={localStorage.getItem("adminRole") === "admin"} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required disabled={localStorage.getItem("adminRole") === "admin"} />
              </div>
              <div className="form-group">
                <label>System Role</label>
                <select value={role} onChange={e => setRole(e.target.value)} disabled={localStorage.getItem("adminRole") === "admin"}>
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              {localStorage.getItem("adminRole") === "super_admin" && (
                <button type="submit" className="submit-btn" style={{ width: '100%', marginTop: '10px' }}>
                  Save Configurations
                </button>
              )}
            </form>
          </div>

          {/* ACTIVITY OVERVIEW */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* COURSE ENROLLMENTS */}
            <div className="admin-card">
              <h2 className="admin-main-header">Course Enrollments ({enrollments.length})</h2>
              {enrollments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {enrollments.map((en, idx) => (
                    <div key={idx} style={{ padding: '15px', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ margin: '0 0 5px 0' }}>{en.courseId?.name || en.courseId?.title || "Unknown Course"}</h4>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Progress: {en.progress}%</span>
                      </div>
                      <span className="status-badge verified">Enrolled</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No courses found for this user.</p>
              )}
            </div>

            {/* EVENT REGISTRATIONS */}
            <div className="admin-card">
              <h2 className="admin-main-header">Event Registrations ({events.length})</h2>
              {events.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {events.map((ev, idx) => (
                    <div key={idx} style={{ padding: '15px', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ margin: '0 0 5px 0' }}>{ev.eventId?.title || ev.eventId?.name || ev.title || "Unknown Event"}</h4>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Date: {new Date(ev.eventId?.date).toLocaleDateString()}</span>
                      </div>
                      <span className="status-badge verified">Registered</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No event registrations found.</p>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminUserDetails;