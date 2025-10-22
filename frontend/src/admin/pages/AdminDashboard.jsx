import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import "../styles/AdminDashboard.css"; // Import the CSS file

// Real API function to connect to your backend
const adminDashboardAPI = {
  getStats: async () => {
    // Get token from localStorage (adjust based on how you store auth tokens)
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    
    const response = await fetch('http://localhost:5000/api/admin/dashboard/stats', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized - Please login again');
      }
      if (response.status === 403) {
        throw new Error('Access denied - Admin privileges required');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return { data };
  }
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalComplaints: 0,
    pendingComplaints: 0,
    resolvedComplaints: 0,
    totalDepartments: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const { data } = await adminDashboardAPI.getStats();
      setStats(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-content">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-content">
          <div className="error-icon">⚠️</div>
          <p className="error-message">{error}</p>
          {error.includes('Unauthorized') && (
            <button
              onClick={() => {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('token');
                window.location.href = '/admin/login';
              }}
              className="error-login-btn"
            >
              Go to Login
            </button>
          )}
          <button
            onClick={() => {
              setError(null);
              setLoading(true);
              fetchStats();
            }}
            className="error-retry-btn"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const complaintData = [
    { name: 'Pending', value: stats.pendingComplaints, color: '#f59e0b' },
    { name: 'Resolved', value: stats.resolvedComplaints, color: '#10b981' }
  ];

  const overviewData = [
    { name: 'Users', value: stats.totalUsers },
    { name: 'Complaints', value: stats.totalComplaints },
    { name: 'Departments', value: stats.totalDepartments }
  ];

  const StatCard = ({ title, value, icon, subtitle }) => (
    <div className="stat-card">
      <div className="stat-card-info">
        <p className="stat-card-title">{title}</p>
        <p className="stat-card-value">{value.toLocaleString()}</p>
        {subtitle && <p className="stat-card-subtitle">{subtitle}</p>}
      </div>
      <div className="stat-card-icon">{icon}</div>
    </div>
  );

  const completionRate = stats.totalComplaints > 0 
    ? ((stats.resolvedComplaints / stats.totalComplaints) * 100).toFixed(1)
    : 0;

  return (
    <div className="dashboard-container">
      <div className="dashboard-wrapper">
        {/* Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">admin dashboard</h1>
          <p className="dashboard-subtitle">
            monitor your platform's key metrics and performance with real-time insights
          </p>
          <div className="dashboard-timestamp">
            last updated: {new Date().toLocaleString()}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon="👥"
          />
          <StatCard
            title="Total Complaints"
            value={stats.totalComplaints}
            icon="📋"
          />
          <StatCard
            title="Pending Complaints"
            value={stats.pendingComplaints}
            icon="⏳"
            subtitle="needs attention"
          />
          <StatCard
            title="Departments"
            value={stats.totalDepartments}
            icon="🏢"
          />
        </div>

        {/* Resolution Summary */}
        <div className="resolution-card">
          <h2 className="resolution-title">resolution summary</h2>
          <div className="resolution-grid">
            <div className="resolution-item">
              <div className="resolution-value resolved">{stats.resolvedComplaints}</div>
              <div className="resolution-label">resolved</div>
            </div>
            <div className="resolution-item">
              <div className="resolution-value pending">{stats.pendingComplaints}</div>
              <div className="resolution-label">pending</div>
            </div>
            <div className="resolution-item">
              <div className="resolution-value rate">{completionRate}%</div>
              <div className="resolution-label">resolution rate</div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="charts-grid">
          {/* Bar Chart */}
          <div className="chart-card">
            <h3 className="chart-title">
              <span className="chart-accent-bar"></span>
              system overview
            </h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={overviewData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#64748b" 
                    fontSize={12} 
                    fontWeight="600"
                    fontFamily="'Poppins', sans-serif"
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={12} 
                    fontWeight="600"
                    fontFamily="'Poppins', sans-serif"
                  />
                  <Tooltip
                    formatter={(value) => [value.toLocaleString(), 'Count']}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '2px solid #1e293b',
                      borderRadius: '0',
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                      fontFamily: "'Poppins', sans-serif",
                      fontWeight: '600'
                    }}
                  />
                  <Bar dataKey="value" fill="#ec4899" radius={[0, 0, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

         
          <div className="chart-card">
            <h3 className="chart-title">
              <span className="chart-accent-bar green"></span>
              complaint status
            </h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={complaintData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, value, percent }) => 
                      `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                    }
                    labelLine={false}
                    fontSize={12}
                    fontWeight="600"
                    fontFamily="'Poppins', sans-serif"
                  >
                    {complaintData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '2px solid #1e293b',
                      borderRadius: '0',
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                      fontFamily: "'Poppins', sans-serif",
                      fontWeight: '600'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
         </div>

      

         {/* Alert for pending complaints */}
         {stats.pendingComplaints > 20 && (
          <div className="alert-card">
            <div className="alert-content">
              <div className="alert-icon">⚠️</div>
              <div>
                <h4 className="alert-title">high pending complaints alert</h4>
                <p className="alert-message">
                  you have {stats.pendingComplaints} pending complaints that require immediate attention.
                </p>
              </div>
            </div>
          </div>
          )}
       </div>
    </div>
  );
};

export default AdminDashboard;