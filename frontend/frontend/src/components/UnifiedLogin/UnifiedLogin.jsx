import React, { useState } from "react";
import api from "../../api/apiClient";
import { useAuth } from "../../context/AuthContext";
import "./UnifiedLogin.css";

const UnifiedLogin = () => {
  const { setToken, setUser } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError(""); // Clear error when typing
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/unified-login", formData);
      const data = res.data;

      // Determine redirect path based on role
      if (data.role === "super_admin") {
        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("adminRole", "super_admin");
        localStorage.setItem("adminName", data.name || "Super Admin");
        window.location.href = "/super-admin-dashboard";
      } else if (data.role === "admin") {
        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("adminRole", "admin");
        localStorage.setItem("adminName", data.name || "Entrepreneur");
        window.location.href = "/admin-dashboard";
      } else {
        // Standard User
        localStorage.setItem("token", data.token);
        localStorage.setItem("userToken", data.token);
        localStorage.setItem("loggedInUser", JSON.stringify({ email: formData.email, role: "user" }));
        
        if (data.isFirstLogin) {
          alert("This is your first time logging in. Please change your temporary password.");
          window.location.href = "/change-password";
        } else {
          window.location.href = "/";
        }
      }
    } catch (err) {
      console.error("Login Error:", err);
      const errMsg = err.response?.data?.error || "Invalid credentials. Please try again.";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="unified-login-container">
      {/* Decorative Glow Orbs */}
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>
      <div className="glow-orb orb-3"></div>

      <div className="unified-login-card">
        {/* Logo Icon matching Vexa Chatbot style */}
        <div className="unified-login-header-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </div>

        <form className="unified-login-form" onSubmit={handleLogin}>
          <h1>Welcome Back</h1>
          <p className="unified-login-subtitle">LMS Secure Portal</p>
          
          {error && (
            <div className="auth-error-message">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="unified-login-submit-btn" disabled={loading}>
            {loading ? (
              <span className="btn-spinner-container">
                <span className="btn-spinner"></span>
                <span>Authenticating...</span>
              </span>
            ) : (
              "Sign In"
            )}
          </button>

          <div className="unified-login-footer">
            <span>New to LearnX?</span>
            <a href="/create-account" className="register-link">Create an account</a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UnifiedLogin;
