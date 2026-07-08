import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/apiClient";
import "./AdminDashboard.css";
import SuperAdminContent from "./SuperAdminContent";
import AdminRegistrations from "./AdminRegistrations";
import AdminOverview from "./AdminOverview";
import AdminCareersPage from "./AdminCareers";
import AdminApplicationsPage from "./AdminApplications";

const SuperAdminDashboard = () => {
  const token = localStorage.getItem("adminToken");
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [registerNumber, setRegisterNumber] = useState("");

  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("individual");
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showCareersMenu, setShowCareersMenu] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter]);



  useEffect(() => {
    if (!token) {
      window.location.href = "/admin-login";
      return;
    }
    fetchUsers();
  }, [token]);

  const fetchUsers = async () => {
    try {
      const res = await API.get("/admin/users");
      
      const usersData = Array.isArray(res.data)
        ? res.data
        : res.data.users || res.data.data || [];
  
      setUsers(usersData);
    } catch (error) {
      console.error(error);
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      try {
        await API.delete(`/admin/users/${id}`);
        fetchUsers();
      } catch (error) {
        console.error(error);
        const errorMsg = error.response?.data?.error || "Failed to delete user";
        alert(errorMsg);
      }
    }
  };

  const logoutAdmin = () => {
    localStorage.clear();
    window.location.href = "/admin-login";
  };

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/create-user", { name, email, registerNumber });
      
      alert("User Created Successfully");
      setName("");
      setEmail("");
      setRegisterNumber("");
      setShowCreateUser(false);
      
      fetchUsers();
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.error || "User Creation Failed";
      alert(errorMsg);
    }
  };

  const createAdmin = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/create-admin", {
        name: adminName,
        email: adminEmail,
        password: adminPassword
      });
      
      alert("Admin Node Deployed Successfully");
      setAdminName("");
      setAdminEmail("");
      setAdminPassword("");
      setShowCreateAdmin(false);
      
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.error || "Admin Creation Failed";
      alert(errorMsg);
    }
  };

  const sortedUsers = [...users].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const individuals = sortedUsers.filter(user => !user.createdBy);
  const entrepreneurs = sortedUsers.filter(user => user.createdBy);

  // Pagination Logic
  const activeUsersList = categoryFilter === "individual" ? individuals : entrepreneurs;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = activeUsersList.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(activeUsersList.length / itemsPerPage);

  const renderPagination = (total, current, setCurrent) => {
    if (total <= 1) return null;
    return (
      <div className="pagination-container">
        <button onClick={() => setCurrent(p => Math.max(1, p - 1))} disabled={current === 1} className="page-btn">Prev</button>
        {Array.from({ length: total }, (_, i) => i + 1).map(page => (
          <button key={page} onClick={() => setCurrent(page)} className={`page-btn ${current === page ? 'active' : ''}`}>{page}</button>
        ))}
        <button onClick={() => setCurrent(p => Math.min(total, p + 1))} disabled={current === total} className="page-btn">Next</button>
      </div>
    );
  };

  const renderUserCard = (item, index) => {
    return (
      <div 
        className="user-card" 
        key={item._id || index} 
        onClick={() => navigate(`/admin-dashboard/user/${item._id}`)}
        style={{ cursor: 'pointer' }}
      >
        <div className="user-card-top">
          <div className="avatar-container">
            <div className="profile-avatar">👤</div>
            <div>
              <h3 className="user-card-name">{item.name || item.studentName || "Anonymous Node"}</h3>
              <span className="user-card-id">ID: {item._id ? item._id.slice(-8) : "N/A"}</span>
            </div>
          </div>
          <span className={`status-badge ${item.isVerified ? "verified" : "pending"}`}>
            {item.isVerified ? "Verified" : "Pending"}
          </span>
        </div>
        
        <div className="user-card-body">
          <div className="info-row">
            <span className="info-label">Network Route</span>
            <span className="info-value email-value">{item.email}</span>
          </div>
        </div>

        {localStorage.getItem("adminRole") === "super_admin" && (
          <div className="user-card-footer">
            <button className="card-delete-btn" onClick={(e) => { e.stopPropagation(); deleteUser(item._id); }}>
              Terminate Registry Account
            </button>
          </div>
        )}
      </div>
    );
  };

  return (

    <div className="admin-dashboard">
      {/* SIDEBAR */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="brand-icon">🛡️</span>
            <h2>Admin </h2>
          </div>
          <button className="hamburger-btn" onClick={() => setIsSidebarOpen(false)} style={{ margin: 0 }}>×</button>
        </div>
        
        <nav className="sidebar-nav">
          <button
            className={`sidebar-link ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("overview");
              setShowCreateUser(false);
              setIsSidebarOpen(false);
            }}
          >
             Dashboard
          </button>

          <div 
            onMouseEnter={() => setShowCategoryMenu(true)}
            onMouseLeave={() => setShowCategoryMenu(false)}
            style={{ position: 'relative' }}
          >
            <button
              className={`sidebar-link ${activeTab === "users" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("users");
                setShowCreateUser(false);
                setShowCategoryMenu(prev => !prev);
              }}
            >
               User Management
            </button>
            
            {showCategoryMenu && (
              <div 
                style={{ 
                  padding: '4px 16px 12px 32px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '6px',
                  animation: 'fadeIn 0.2s ease'
                }}
              >
                <button
                  onClick={() => {
                    setCategoryFilter("individual");
                    setActiveTab("users");
                    setIsSidebarOpen(false);
                    setShowCategoryMenu(false);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: categoryFilter === "individual" ? 'var(--accent-color)' : 'var(--text-muted)',
                    fontWeight: categoryFilter === "individual" ? '700' : '600',
                    fontSize: '13px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '6px 0',
                    transition: 'all 0.2s ease'
                  }}
                >
                  • Individual
                </button>
                <button
                  onClick={() => {
                    setCategoryFilter("entrepreneur");
                    setActiveTab("users");
                    setIsSidebarOpen(false);
                    setShowCategoryMenu(false);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: categoryFilter === "entrepreneur" ? 'var(--accent-color)' : 'var(--text-muted)',
                    fontWeight: categoryFilter === "entrepreneur" ? '700' : '600',
                    fontSize: '13px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '6px 0',
                    transition: 'all 0.2s ease'
                  }}
                >
                  • Entrepreneur
                </button>
              </div>
            )}
          </div>

          <button
            className={`sidebar-link ${activeTab === "content" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("content");
              setShowCreateUser(false);
              setIsSidebarOpen(false);
            }}
          >
             Course Management
          </button>

          <button
            className={`sidebar-link ${activeTab === "registrations" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("registrations");
              setShowCreateUser(false);
              setIsSidebarOpen(false);
            }}
          >
             Event Registrations
          </button>
          
          <div 
            onMouseEnter={() => setShowCareersMenu(true)}
            onMouseLeave={() => setShowCareersMenu(false)}
            style={{ position: 'relative' }}
          >
            <button
              className={`sidebar-link ${activeTab === "careers" || activeTab === "applications" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("careers");
                setShowCreateUser(false);
                setShowCareersMenu(prev => !prev);
              }}
            >
               Careers Management
            </button>
            
            {showCareersMenu && (
              <div 
                style={{ 
                  padding: '4px 16px 12px 32px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '6px',
                  animation: 'fadeIn 0.2s ease'
                }}
              >
                <button
                  onClick={() => {
                    setActiveTab("careers");
                    setIsSidebarOpen(false);
                    setShowCareersMenu(false);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: activeTab === "careers" ? 'var(--accent-color)' : 'var(--text-muted)',
                    fontWeight: activeTab === "careers" ? '700' : '600',
                    fontSize: '13px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '6px 0',
                    transition: 'all 0.2s ease'
                  }}
                >
                  • Manage Jobs
                </button>
                <button
                  onClick={() => {
                    setActiveTab("applications");
                    setIsSidebarOpen(false);
                    setShowCareersMenu(false);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: activeTab === "applications" ? 'var(--accent-color)' : 'var(--text-muted)',
                    fontWeight: activeTab === "applications" ? '700' : '600',
                    fontSize: '13px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '6px 0',
                    transition: 'all 0.2s ease'
                  }}
                >
                  • Job Applications
                </button>
              </div>
            )}
          </div>
          
          {/* <button className="sidebar-link" onClick={() => window.open("/events", "_blank")}>
            Live Events
          </button> */}
          
         

        </nav>

        <button className="logout-btn" onClick={logoutAdmin}>
           Sign Out
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <div className="mobile-header">
          <button className="hamburger-btn" onClick={() => setIsSidebarOpen(true)}>☰</button>
        </div>
        {activeTab === "content" && <SuperAdminContent />}
        {activeTab === "registrations" && <AdminRegistrations />}
        {activeTab === "overview" && <AdminOverview />}
        {activeTab === "careers" && <AdminCareersPage />}
        {activeTab === "applications" && <AdminApplicationsPage />}
        
        {activeTab === "users" && (
          <>
            <header className="header-container" style={{ marginTop: '40px' }}>
              <div className="header-titles">
                <h1>Administrative Management</h1>
                <p className="header-subtitle">Configure real-time server instances, monitor system configurations, and manage application nodes.</p>
              </div>
            
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                {/* <button className="btn" style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => setShowCreateUser(true)}>
                  <span>+</span> Create User
                </button> */}
                   {localStorage.getItem("adminRole") === "super_admin" && categoryFilter !== "individual" && (
            <button className="sidebar-link primary-action" style={{ backgroundColor: '#3b82f6', color: 'white', marginTop: '16px' }} onClick={() => setShowCreateAdmin(true)}>
              ➕ Create Admin
            </button>
          )}
                {localStorage.getItem("adminRole") === "super_admin" && (
                  <button className="wipe-all-btn" onClick={() => {
                      if(window.confirm("Are you absolutely sure you want to clear all users from the current view?")) {
                          setUsers([]);
                      }
                  }}>
                    Delete All Users
                  </button>
                )}
              </div>
            </header>





        {/* USERS LIST */}
        <section className="users-section-wrapper" style={{ marginBottom: '40px' }}>
          <div className="section-header">
            <h2>{categoryFilter === "individual" ? "Self-Registered Users (Individual)" : "Admin-Provisioned Users (Entrepreneur)"}</h2>
            <span className="counter-badge">{activeUsersList.length} Active Nodes</span>
          </div>

          <div className="cards-grid">
            {currentUsers.length > 0 ? (
              currentUsers.map((item, index) => renderUserCard(item, index))
            ) : (
              <div className="empty-state">
                <div className="empty-icon">📁</div>
                <h3>No Users Found</h3>
                <p>No active profiles discovered in the {categoryFilter} category.</p>
              </div>
            )}
          </div>
          
          {renderPagination(totalPages, currentPage, setCurrentPage)}
        </section>
        </>
        )}
      </main>

      {/* CREATE USER POPUP MODAL
      {showCreateUser && (
        <div className="popup-overlay">
          <div className="create-user-popup">
            <button className="popup-close" onClick={() => setShowCreateUser(false)}>🗙</button>
            <div className="popup-header">
              <h2 className="popup-title">Deploy User Node</h2>
              <p className="popup-subtitle">Provision an automated user credential architecture inside live operational clusters.</p>
            </div>
            
            <form onSubmit={createUser} className="popup-form">
              <div className="input-group">
                <label>Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alexander Wright"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              
              <div className="input-group">
                <label>Target Domain Communication Endpoint</label>
                <input
                  type="email"
                  placeholder="e.g. alex@enterprise.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label>Registered Number</label>
                <input
                  type="text"
                  placeholder="e.g. 10024A"
                  value={registerNumber}
                  onChange={(e) => setRegisterNumber(e.target.value)}
                  required
                />
              </div>
              
              <button type="submit" className="create-btn">Execute Deployment</button>
            </form>
          </div>
        </div>
      )} */}

      {/* CREATE ADMIN POPUP MODAL */}
      {showCreateAdmin && (
        <div className="popup-overlay">
          <div className="create-user-popup">
            <button className="popup-close" onClick={() => setShowCreateAdmin(false)}>🗙</button>
            <div className="popup-header">
              <h2 className="popup-title">Deploy Admin Node</h2>
              <p className="popup-subtitle">Provision a new administrator account with user management capabilities.</p>
            </div>
            
            <form onSubmit={createAdmin} className="popup-form">
              <div className="input-group">
                <label>Structural Identity Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  required
                />
              </div>
              
              <div className="input-group">
                <label>Target Domain Communication Endpoint</label>
                <input
                  type="email"
                  placeholder="e.g. john@enterprise.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label>Access Key (Password)</label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
              
              <button type="submit" className="create-btn">Execute Deployment</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;
