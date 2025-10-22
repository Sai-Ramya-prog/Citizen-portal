import "../styles/AdminDepartments.css";
import { useState, useEffect } from "react";
import { PlusCircle, Edit2, Trash2, TrendingUp, TrendingDown, Clock, CheckCircle, AlertCircle, Building2, BarChart3 } from "lucide-react";

// Real API functions to connect to your backend
const adminDepartmentsAPI = {
  getAll: async () => {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    const response = await fetch('http://localhost:5000/api/admin/departments', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) throw new Error('Failed to fetch departments');
    return { data: await response.json() };
  },
  
  create: async (departmentData) => {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    const response = await fetch('http://localhost:5000/api/admin/departments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(departmentData)
    });
    if (!response.ok) throw new Error('Failed to create department');
    return { data: await response.json() };
  },
  
  update: async (id, departmentData) => {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    const response = await fetch(`http://localhost:5000/api/admin/departments/${id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(departmentData)
    });
    if (!response.ok) throw new Error('Failed to update department');
    return { data: await response.json() };
  },
  
  delete: async (id) => {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    const response = await fetch(`http://localhost:5000/api/admin/departments/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) throw new Error('Failed to delete department');
  }
};

const AdminDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    rank: '',
    change: '',
    responseRate: '',
    avgResponse: '',
    resolutionRate: '',
    resolved: '',
    total: ''
  });

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const { data } = await adminDepartmentsAPI.getAll();
      setDepartments(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      rank: '',
      change: '',
      responseRate: '',
      avgResponse: '',
      resolutionRate: '',
      resolved: '',
      total: ''
    });
    setEditingDept(null);
  };

  const openModal = (department = null) => {
    if (department) {
      setEditingDept(department);
      setFormData({
        name: department.name || '',
        rank: department.rank || '',
        change: department.change || '',
        responseRate: department.responseRate || '',
        avgResponse: department.avgResponse || '',
        resolutionRate: department.resolutionRate || '',
        resolved: department.resolved || '',
        total: department.total || ''
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      alert('Department name is required');
      return;
    }

    try {
      const submitData = {
        name: formData.name.trim(),
        ...(formData.rank && { rank: Number(formData.rank) }),
        ...(formData.change && { change: Number(formData.change) }),
        ...(formData.responseRate && { responseRate: Number(formData.responseRate) }),
        ...(formData.avgResponse && { avgResponse: formData.avgResponse }),
        ...(formData.resolutionRate && { resolutionRate: Number(formData.resolutionRate) }),
        ...(formData.resolved && { resolved: Number(formData.resolved) }),
        ...(formData.total && { total: Number(formData.total) })
      };

      if (editingDept) {
        const { data } = await adminDepartmentsAPI.update(editingDept._id, submitData);
        setDepartments(departments.map(d => d._id === editingDept._id ? data : d));
      } else {
        const { data } = await adminDepartmentsAPI.create(submitData);
        setDepartments([...departments, data]);
      }
      closeModal();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Operation failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" department? This action cannot be undone.`)) return;
    
    try {
      await adminDepartmentsAPI.delete(id);
      setDepartments(departments.filter(d => d._id !== id));
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to delete department');
    }
  };

  const getPerformanceColor = (rate) => {
    if (rate >= 80) return 'performance-high';
    if (rate >= 60) return 'performance-medium';
    return 'performance-low';
  };

  const getTrendIcon = (change) => {
    if (change > 0) return <TrendingUp className="w-4 h-4 trend-up" />;
    if (change < 0) return <TrendingDown className="w-4 h-4 trend-down" />;
    return null;
  };

  if (loading) {
    return (
      <div className="admin-container loading">
        <div className="loading-content">
          <div className="spinner"></div>
          <p>loading departments...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-container error">
        <div className="error-content">
          <AlertCircle className="error-icon" />
          <p className="error-message">{error}</p>
          <button 
            onClick={fetchDepartments}
            className="btn-try-again"
          >
            try again
          </button>
        </div>
      </div>
    );
  }

  const totalIssues = departments.reduce((sum, d) => sum + (d.total || 0), 0);
  const totalResolved = departments.reduce((sum, d) => sum + (d.resolved || 0), 0);
  const avgResponseRate = departments.length > 0 
    ? Math.round(departments.reduce((sum, d) => sum + (d.responseRate || 0), 0) / departments.length)
    : 0;

  return (
    <div className="admin-container">
      <div className="admin-content">
        {/* Header */}
        <div className="admin-header">
          <div>
            <div className="header-title-container">
              <div className="header-icon">
                <Building2 className="icon" />
              </div>
              <h1>department management</h1>
            </div>
            <p>manage departments and monitor performance metrics in real-time</p>
          </div>
          <button
            onClick={() => openModal()}
            className="btn-add"
          >
            <PlusCircle className="btn-icon" />
            add department
          </button>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon-container">
                <Building2 className="stat-icon" />
              </div>
              <div className="stat-value">{departments.length}</div>
            </div>
            <div className="stat-label">total departments</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon-container">
                <BarChart3 className="stat-icon" />
              </div>
              <div className="stat-value">{totalIssues}</div>
            </div>
            <div className="stat-label">total issues</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon-container">
                <CheckCircle className="stat-icon" />
              </div>
              <div className="stat-value">{totalResolved}</div>
            </div>
            <div className="stat-label">resolved issues</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon-container">
                <TrendingUp className="stat-icon" />
              </div>
              <div className="stat-value">{avgResponseRate}%</div>
            </div>
            <div className="stat-label">avg response rate</div>
          </div>
        </div>

        {/* Departments Grid */}
        {departments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏢</div>
            <h3>no departments yet</h3>
            <p>create your first department to get started with management</p>
            <button
              onClick={() => openModal()}
              className="btn-create"
            >
              create department
            </button>
          </div>
        ) : (
          <div className="departments-grid">
            {departments.map((dept) => (
              <div key={dept._id} className="dept-card">
                <div className="dept-content">
                  {/* Header */}
                  <div className="dept-header">
                    <div>
                      <h3>{dept.name}</h3>
                      {dept.rank && (
                        <div className="rank-badge">
                          #{dept.rank} rank
                        </div>
                      )}
                    </div>
                    <div className="dept-actions">
                      <button
                        onClick={() => openModal(dept)}
                        className="btn-edit"
                      >
                        <Edit2 className="action-icon" />
                      </button>
                      <button
                        onClick={() => handleDelete(dept._id, dept.name)}
                        className="btn-delete"
                      >
                        <Trash2 className="action-icon" />
                      </button>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="dept-metrics">
                    {/* Performance Change */}
                    {dept.change !== undefined && dept.change !== 0 && (
                      <div className="metric-item">
                        <span className="metric-label">performance</span>
                        <div className="metric-value">
                          {getTrendIcon(dept.change)}
                          <span className={dept.change > 0 ? 'trend-up' : 'trend-down'}>
                            {dept.change > 0 ? '+' : ''}{dept.change}%
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Response Rate */}
                    {dept.responseRate > 0 && (
                      <div className="metric-item">
                        <span className="metric-label">response rate</span>
                        <span className={`metric-badge ${getPerformanceColor(dept.responseRate)}`}>
                          {dept.responseRate}%
                        </span>
                      </div>
                    )}

                    {/* Average Response Time */}
                    {dept.avgResponse && (
                      <div className="metric-item">
                        <span className="metric-label">
                          <Clock className="metric-icon" />
                          avg response
                        </span>
                        <span className="metric-text">{dept.avgResponse}</span>
                      </div>
                    )}

                    {/* Resolution Rate */}
                    {dept.resolutionRate > 0 && (
                      <div className="metric-item">
                        <span className="metric-label">
                          <CheckCircle className="metric-icon" />
                          resolution rate
                        </span>
                        <span className={`metric-badge ${getPerformanceColor(dept.resolutionRate)}`}>
                          {dept.resolutionRate}%
                        </span>
                      </div>
                    )}

                    {/* Issues Progress */}
                    {(dept.resolved > 0 || dept.total > 0) && (
                      <div className="metric-item">
                        <div className="progress-header">
                          <span className="metric-label">issues progress</span>
                          <span className="progress-text">
                            {dept.resolved || 0} / {dept.total || 0}
                          </span>
                        </div>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill"
                            style={{ width: `${dept.total > 0 ? (dept.resolved / dept.total) * 100 : 0}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-content">
                <h2>{editingDept ? 'edit department' : 'create new department'}</h2>
                
                <div className="modal-form">
                  <div className="form-grid">
                    <div className="form-group full-width">
                      <label>
                        department name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        rank
                      </label>
                      <input
                        type="number"
                        value={formData.rank}
                        onChange={(e) => setFormData({...formData, rank: e.target.value})}
                        min="1"
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        change (%)
                      </label>
                      <input
                        type="number"
                        value={formData.change}
                        onChange={(e) => setFormData({...formData, change: e.target.value})}
                        step="0.1"
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        response rate (%)
                      </label>
                      <input
                        type="number"
                        value={formData.responseRate}
                        onChange={(e) => setFormData({...formData, responseRate: e.target.value})}
                        min="0"
                        max="100"
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        avg response time
                      </label>
                      <input
                        type="text"
                        value={formData.avgResponse}
                        onChange={(e) => setFormData({...formData, avgResponse: e.target.value})}
                        placeholder="e.g., 1.2 days"
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        resolution rate (%)
                      </label>
                      <input
                        type="number"
                        value={formData.resolutionRate}
                        onChange={(e) => setFormData({...formData, resolutionRate: e.target.value})}
                        min="0"
                        max="100"
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        resolved issues
                      </label>
                      <input
                        type="number"
                        value={formData.resolved}
                        onChange={(e) => setFormData({...formData, resolved: e.target.value})}
                        min="0"
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        total issues
                      </label>
                      <input
                        type="number"
                        value={formData.total}
                        onChange={(e) => setFormData({...formData, total: e.target.value})}
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="modal-actions">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="btn-cancel"
                    >
                      cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="btn-submit"
                    >
                      {editingDept ? 'update' : 'create'} department
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDepartments;