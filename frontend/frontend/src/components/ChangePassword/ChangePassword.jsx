import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../api/apiClient";
import "./ChangePassword.css";

const ChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      alert("New password and confirm password do not match!");
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient.put("/user/change-password", {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      if (response.data.success) {
        alert("Password changed successfully!");
        // Update token if the backend returns a new one
        if (response.data.token) {
          localStorage.setItem("token", response.data.token);
          localStorage.setItem("userToken", response.data.token);
        }
        navigate("/profile");
      } else {
        alert("Failed to change password.");
      }
    } catch (error) {
      console.error("Change Password Error:", error);
      alert(error.response?.data?.error || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-container">
      <form className="change-password-form" onSubmit={handleSubmit}>
        <h1>Change Password</h1>
        <p style={{ textAlign: "center", marginBottom: "20px", color: "var(--text-secondary)" }}>
          Please change your temporary password to a permanent one.
        </p>

        <input
          type="password"
          placeholder="Current Temporary Password"
          name="currentPassword"
          value={formData.currentPassword}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          placeholder="New Password"
          name="newPassword"
          value={formData.newPassword}
          minLength={6}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          placeholder="Confirm New Password"
          name="confirmPassword"
          value={formData.confirmPassword}
          minLength={6}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
};

export default ChangePassword;
