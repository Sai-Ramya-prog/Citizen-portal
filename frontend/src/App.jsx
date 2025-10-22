import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// User components
import Navbar from "./users/components/Navbar";
import Footer from "./users/components/Footer";
import IntroPage from "./users/pages/IntroPage";
import Signup from "./users/pages/Signup";
import Login from "./users/pages/Login";
import Dashboard from "./users/pages/Dashboard";
import ReportIssue from "./users/pages/ReportIssue";
import Leaderboard from "./users/pages/Leaderboard";
import MyReports from "./users/pages/MyReports";

// Admin components
import AdminNavbar from "./admin/components/AdminNavbar";
import AdminFooter from "./admin/components/AdminFooter";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminUsers from "./admin/pages/AdminUsers";
import AdminComplaints from "./admin/pages/AdminComplaints";
import AdminDepartments from "./admin/pages/AdminDepartments";

// Protected Route Components
const ProtectedUserRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem("token");
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const ProtectedAdminRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem("adminToken");
  return isAuthenticated ? children : <Navigate to="/admin/login" />;
};

function App() {
  return (
    <Router>
      <Routes>

        {/* ---------- User Routes ---------- */}
        <Route
          path="/"
          element={
            <>
            
              <IntroPage />
              <Footer />
            </>
          }
        />
        <Route
          path="/signup"
          element={
            <>
             
              <Signup />
              <Footer />
            </>
          }
        />
        <Route
          path="/login"
          element={
            <>
             
              <Login />
              <Footer />
            </>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedUserRoute>
              <Navbar />
              <Dashboard />
              <Footer />
            </ProtectedUserRoute>
          }
        />
        <Route
          path="/report"
          element={
            <ProtectedUserRoute>
              <Navbar />
              <ReportIssue />
              <Footer />
            </ProtectedUserRoute>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <>
              <Navbar />
              <Leaderboard />
              <Footer />
            </>
          }
        />
        <Route
          path="/myreports"
          element={
            <ProtectedUserRoute>
              <Navbar />
              <MyReports />
              <Footer />
            </ProtectedUserRoute>
          }
        />

        {/* ---------- Admin Routes ---------- */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedAdminRoute>
              <AdminNavbar />
              <AdminDashboard />
              <AdminFooter />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedAdminRoute>
              <AdminNavbar />
              <AdminUsers />
              <AdminFooter />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <ProtectedAdminRoute>
              <AdminNavbar />
              <AdminComplaints />
              <AdminFooter />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/departments"
          element={
            <ProtectedAdminRoute>
              <AdminNavbar />
              <AdminDepartments />
              <AdminFooter />
            </ProtectedAdminRoute>
          }
        />

        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;