import React, { useState, useEffect } from "react";
import "../styles/Leaderboard.css";
import { FaMapMarkerAlt, FaUsers, FaThumbsUp, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { leaderboardAPI } from "../../api";

function Leaderboard() {
  const [activeTab, setActiveTab] = useState("issues");
  const [issues, setIssues] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch top issues
  const fetchTopIssues = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await leaderboardAPI.getTopIssues();
      setIssues(response.data);
    } catch (err) {
      console.error('Error fetching top issues:', err);
      setError('Failed to load top issues');
    } finally {
      setLoading(false);
    }
  };

  // Fetch departments
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await leaderboardAPI.getDepartments();
      setDepartments(response.data);
    } catch (err) {
      console.error('Error fetching departments:', err);
      setError('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  // Load data when component mounts or tab changes
  useEffect(() => {
    if (activeTab === "issues") {
      fetchTopIssues();
    } else if (activeTab === "departments") {
      fetchDepartments();
    }
  }, [activeTab]);

  // Helper function to get severity badge color
  const getSeverityColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'HIGH': return 'red';
      case 'MEDIUM': return 'orange';
      case 'LOW': return 'yellow';
      default: return 'gray';
    }
  };

  // Helper function to format time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  return (
    <div className="leaderboard-page">
      <h1>Community Leaderboards</h1>
      <p>
        See what issues matter most to your community and track government
        department performance
      </p>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={activeTab === "issues" ? "active" : ""}
          onClick={() => setActiveTab("issues")}
        >
          Issues Leaderboard
        </button>
        <button
          className={activeTab === "departments" ? "active" : ""}
          onClick={() => setActiveTab("departments")}
        >
          Department Performance
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p>Loading...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
          <p>{error}</p>
          <button onClick={activeTab === "issues" ? fetchTopIssues : fetchDepartments}>
            Try Again
          </button>
        </div>
      )}

      {/* Issues Tab */}
      {activeTab === "issues" && !loading && !error && (
        <div className="issues-list">
          <div className="update-label">🔄 Updated every hour</div>
          {issues.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p>No issues found</p>
            </div>
          ) : (
            issues.map((issue, index) => (
              <div className="issue-card" key={issue._id}>
                <div className="rank">#{index + 1}</div>
                <div className="issue-content">
                  <div className="issue-header">
                    <span
                      className="badge"
                      style={{ background: getSeverityColor(issue.severity) }}
                    >
                      {issue.severity || 'MEDIUM'}
                    </span>
                    <span className="category">{issue.category}</span>
                  </div>
                  <h3>{issue.title}</h3>
                  <p>{issue.description}</p>
                  <div className="issue-meta">
                    <span><FaMapMarkerAlt /> {issue.location}</span>
                    <span><FaUsers /> {issue.supporters || 0} supporters</span>
                    <span className="time">{formatTime(issue.createdAt)}</span>
                  </div>
                </div>
                <div className="vote-box">
                  <FaThumbsUp />
                  <span>{issue.supporters || 0}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Departments Tab */}
      {activeTab === "departments" && !loading && !error && (
        <div className="departments-list">
          <div className="update-label">📊 Updated monthly based on response time, resolution rate, and citizen satisfaction</div>
          {departments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p>No department data found</p>
            </div>
          ) : (
            departments.map(dept => (
              <div className="dept-card" key={dept._id}>
                <div className="dept-header">
                  <div className="dept-rank">
                    <span className="rank-number">{dept.rank || 'N/A'}</span>
                    <span className={`change ${dept.change >= 0 ? 'positive' : 'negative'}`}>
                      {dept.change >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                      {Math.abs(dept.change || 0)}% from last month
                    </span>
                  </div>
                  <h3>{dept.name}</h3>
                </div>
                
                <div className="dept-stats">
                  <div className="stat">
                    <span className="stat-label">Response Rate</span>
                    <span className="stat-value">{dept.responseRate || 0}%</span>
                  </div>
                  
                  <div className="stat-group">
                    <div className="stat">
                      <span className="stat-label">Avg Response</span>
                      <span className="stat-value">{dept.avgResponse || 'N/A'}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Resolution Rate</span>
                      <span className="stat-value">{dept.resolutionRate || 0}%</span>
                    </div>
                  </div>
                  
                  <div className="stat">
                    <span className="stat-label">Issues Resolved: {dept.resolved || 0}</span>
                    <span className="stat-label">Total Issues: {dept.total || 0}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Leaderboard;