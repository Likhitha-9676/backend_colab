import React from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import "./App.css";

// AUTH & THEME CONTEXT
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

// COMMON NEW
import Navbar from "./components/Navbar";
import Hero from "./components/Hero/Hero";
import Footer from "./components/Footer/Footer";
import CustomCursor from "./components/CustomCursor";
import LearnXHelper from "./components/LearnXHelper/LearnXHelper";

// AUTH PAGES
import CreateAccount from "./components/CreateAccount/CreateAccount";
import UnifiedLogin from "./components/UnifiedLogin/UnifiedLogin";
import ChangePassword from "./components/ChangePassword/ChangePassword";
import VerifyEmail from "./components/VerifyEmail/VerifyEmail";

// NEW PAGES
import Courses from "./pages/Courses";
import CourseDetails from "./pages/CourseDetails";
import CoursePlayer from "./pages/CoursePlayer";
import Events from "./pages/Events";
import Profile from "./pages/Profile";
import Certificate from "./pages/Certificate";

// OLD COMPATIBLE (FOR HOMEPAGE VIEWPORT PRESERVING)
import OldCourses from "./components/Courses/Courses";

// DASHBOARD
import UserDashboard from "./components/UserDashboard/UserDashboard";
import AdminDashboard from "./components/AdminDashboard/AdminDashboard";
import SuperAdminDashboard from "./components/AdminDashboard/SuperAdminDashboard";
import AdminUserDetails from "./components/AdminDashboard/AdminUserDetails";

function HomePage() {
  return (
    <>
      <Hero />
      <OldCourses home={true} />
      <Events home={true} />
      <Footer />
    </>
  );
}

function AppContent() {
  const location = useLocation();
  const { user, loading } = useAuth();

  // Wait for auth to initialize to prevent premature redirects
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#020617', color: '#f8fafc' }}>
        <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const isAuthRoute =
    location.pathname === "/login" ||
    location.pathname === "/user-login" ||
    location.pathname === "/admin-login" ||
    location.pathname === "/create-account" ||
    location.pathname === "/change-password" ||
    location.pathname.includes("verify-email");

  // Global Auth Wall: Redirect unauthenticated users to login page
  const isAdminLoggedIn = !!localStorage.getItem("adminToken");
  
  if (!user && !isAdminLoggedIn && !isAuthRoute) {
    return <Navigate to="/login" replace />;
  }

  // Hide the global Navbar in LMS player, dashboards, verify-email screen, and auth pages
  const hideNavbar =
    location.pathname === "/admin-dashboard" ||
    location.pathname === "/super-admin-dashboard" ||
    location.pathname.startsWith("/admin-dashboard/user/") ||
    location.pathname.startsWith("/super-admin-dashboard/user/") ||
    location.pathname === "/user-dashboard" ||
    location.pathname.includes("verify-email") ||
    location.pathname.startsWith("/player/") ||
    location.pathname === "/login" ||
    location.pathname === "/user-login" ||
    location.pathname === "/admin-login" ||
    location.pathname === "/create-account" ||
    location.pathname === "/change-password";

  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        {/* HOME */}
        <Route path="/" element={<HomePage />} />

        {/* COURSES & PLAYER */}
        <Route path="/courses" element={<Courses />} />
        <Route path="/course/:id" element={<CourseDetails />} />
        <Route path="/player/:courseId" element={<CoursePlayer />} />

        {/* EVENTS */}
        <Route path="/events" element={<Events />} />

        {/* PROFILE & CERTIFICATE */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/certificate" element={<Certificate />} />
        <Route path="/certificate/preview" element={<Certificate />} />

        {/* OLD ROUTING COMPATIBILITY */}
        <Route path="/create-account" element={<CreateAccount />} />
        <Route path="/user-login" element={<UnifiedLogin />} />
        <Route path="/admin-login" element={<UnifiedLogin />} />
        <Route path="/login" element={<UnifiedLogin />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/user/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/user-dashboard" element={<UserDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/super-admin-dashboard" element={<SuperAdminDashboard />} />
        <Route path="/admin-dashboard/user/:id" element={<AdminUserDetails />} />
        <Route path="/super-admin-dashboard/user/:id" element={<AdminUserDetails />} />
      </Routes>
      {!isAuthRoute && <LearnXHelper />}
    </>
  );
}

function App() {
  return (
    <>
      <CustomCursor />
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
          <AppContent />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </>
  );
}

export default App;