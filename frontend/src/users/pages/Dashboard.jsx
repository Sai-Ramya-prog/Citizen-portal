import React, { useState, useEffect ,useRef  } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Dashboard.css";
import { 
  FaLightbulb, 
  FaTint, 
  FaRoad, 
  FaHome, 
  FaTrash, 
  FaShieldAlt, 
  FaTree, 
  FaWifi,
  FaSearch,
  FaMapMarkerAlt,
  FaUsers,
  FaClock,
  FaExclamationTriangle,
  FaCheckCircle,
  FaCar,
  FaTools
} from "react-icons/fa";

const iconMap = {
  "FaLightbulb": <FaLightbulb />,
  "FaTint": <FaTint />,
  "FaRoad": <FaRoad />,
  "FaHome": <FaHome />,
  "FaTrash": <FaTrash />,
  "FaShieldAlt": <FaShieldAlt />,
  "FaTree": <FaTree />,
  "FaWifi": <FaWifi />
};

function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState(null);
  const [trendingIssues, setTrendingIssues] = useState([]);
  const [categories, setCategories] = useState([]);
const navigate = useNavigate();
 const categoriesRef = useRef(null);
 const scrollToCategories = () => {
    categoriesRef.current.scrollIntoView({ behavior: "smooth" });
  };

  // Function to get proper category icons based on name
  const getCategoryIcon = (categoryName) => {
    const iconMapping = {
      "Waste Management": <FaTrash />,
      "Roads & Transport": <FaRoad />,
      "Electricity": <FaLightbulb />,
      "Water Supply": <FaTint />,
      "Building & Housing": <FaHome />,
      "Public Safety": <FaShieldAlt />,
      "Parks & Environment": <FaTree />,
      "Digital Services": <FaWifi />,
      "Garbage Collection": <FaTrash />,
      "Pothole/Road Repair": <FaRoad />,
      "Street Lighting": <FaLightbulb />,
      "Drainage/Sewage": <FaTint />,
      "Traffic Signals": <FaCar />,
      "Other": <FaTools />
    };
    
    return iconMapping[categoryName] || <FaExclamationTriangle />;
  };

  // fetch stats
  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await axios.get("http://localhost:5000/api/dashboard/stats");
        setStats(statsRes.data);

        const trendingRes = await axios.get("http://localhost:5000/api/dashboard/trending");
        setTrendingIssues(trendingRes.data);

        const categoriesRes = await axios.get("http://localhost:5000/api/dashboard/categories");
        setCategories(categoriesRes.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  if (!stats) return <div>Loading...</div>; // prevent undefined errors

  return (
    <div className="dashboard-container">
      {/* Hero Section */}
      <div className="dashboard-hero">
        <h1>Report Civic Issues Instantly</h1>
        <p>Nagrik empowers citizens to report civic issues directly to government departments...</p>
        <div className="hero-actions">
          <button className="btn primary" onClick={() => navigate("/report")}>Report an Issue</button>
          <button className="btn secondary" onClick={scrollToCategories}>View Department Status</button>
        </div>
      </div>

      {/* Search Section */}
      <div className="search-section">
        <h2>Search Existing Issues</h2>
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input 
            type="text"
            placeholder="Search by location, issue type, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="search-btn">Search</button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon total"><FaExclamationTriangle /></div>
          <div className="stat-info">
            <h3>{stats.totalReports}</h3>
            <p>Total Reports</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon resolved"><FaCheckCircle /></div>
          <div className="stat-info">
            <h3>{stats.resolvedReports}</h3>
            <p>Issues Resolved</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon progress"><FaClock /></div>
          <div className="stat-info">
            <h3>{stats.inProgress}</h3>
            <p>In Progress</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon urgent"><FaExclamationTriangle /></div>
          <div className="stat-info">
            <h3>{stats.urgentIssues}</h3>
            <p>Urgent Issues</p>
          </div>
        </div>
      </div>

   {/* Trending Issues */}
<div className="trending-section">
  <h2>Trending Issues</h2>
  <div className="issues-grid">
    {trendingIssues.map((issue, index) => (
      <div className="issue-card" key={issue.id}>
        {/* Replace rank number with image */}
        <div className="issue-image-container">
          {issue.mediaUrl ? (
            <img 
              src={issue.mediaUrl} 
              alt={issue.title}
              className="issue-image"
            />
          ) : (
            <div className="issue-rank">#{issue.rank}</div>
          )}
        </div>
        <div className="issue-content">
          <div className="issue-header">
            {/* Add severity badge */}
            <span className={`severity-badge severity-${issue.severity?.toLowerCase() || 'low'}`}>
              {issue.severity || 'LOW'}
            </span>
            <span className="category">{issue.category}</span>
          </div>
          <h3>{issue.title}</h3>
          <p>{issue.description}</p>
          <div className="issue-meta">
            <span><FaMapMarkerAlt /> {issue.location}</span>
            <span><FaUsers /> {issue.reports} reports</span>
            <span className="time">{issue.time}</span>
          </div>
        </div>
        <div className="issue-category">
          {getCategoryIcon(issue.category)}
        </div>
      </div>
    ))}
  </div>
</div>
      {/* Categories Section */}
      <div className="categories-section" ref={categoriesRef}>
        <h2>Report by Category</h2>
        <div className="categories-grid">
          {categories.map(cat => (
            <div className="category-card" key={cat.id}>
              <div className="category-icon">{getCategoryIcon(cat.name)}</div>
              <div className="category-info">
                <h3>{cat.name}</h3>
                <p>{cat.description}</p>
                <div className="category-stats">
                  <span className="resolved">{cat.resolved} resolved this month</span>
                  <span className="active">{cat.active} active</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;