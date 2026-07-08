import React, { useState } from "react";
import "./CreateAccount.css";

const CreateAccount = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    registerNumber: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          registerNumber: formData.registerNumber
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || "Registration failed");
      }

      alert(data.message || "Account Created Successfully! Please check your email for your password.");
      window.location.href = "/user-login";

    } catch (error) {
      console.error("Registration Error:", error);
      alert(error.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-account-container">
      <form className="create-account-form" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <p style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--text-secondary)' }}>Sign up to start your learning journey. Your password will be emailed to you.</p>
        
        <input
          type="text"
          placeholder="Enter Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          placeholder="Enter Email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          placeholder="Enter Register Number"
          name="registerNumber"
          value={formData.registerNumber}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Account"}
        </button>

        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <a href="/user-login" style={{ color: '#7c3aed', textDecoration: 'none', fontWeight: 'bold' }}>Already have an account? Login</a>
        </div>
      </form>
    </div>
  );
};

export default CreateAccount;