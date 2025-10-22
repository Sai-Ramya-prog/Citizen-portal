import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./../styles/Navbar.css";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear all auth tokens
    localStorage.removeItem('token');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('userToken');
    
    // Clear any user data
    localStorage.removeItem('user');
    localStorage.removeItem('userData');
    
    // Redirect to login page
    navigate('/');
  };

  return (
    <nav className="navbar">
      <h2 className="logo">Civic Portal</h2>
      <ul className="nav-links">
        <li><Link to="/dashboard">Dashboard</Link></li>
        <li><Link to="/report">Report Issue</Link></li>
        <li><Link to="/leaderboard">Leaderboard</Link></li>
        <li><Link to="/myreports">My Reports</Link></li>
        <li>
          <button 
            onClick={handleLogout}
            className="logout-btn"
          >
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;