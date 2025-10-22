import { useEffect, useState, useRef } from "react";
import { adminComplaintsAPI } from "../../api";
import "../styles/AdminComplaints.css";

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, complaint: null });
  const [resolveModal, setResolveModal] = useState({ show: false, complaint: null });
  const [deleting, setDeleting] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [resolvedImage, setResolvedImage] = useState(null);
  const [resolvedNotes, setResolvedNotes] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  
  // Smart refresh state
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const [lastUserAction, setLastUserAction] = useState(Date.now());
  const interactionTimeoutRef = useRef(null);
  const intervalRef = useRef(null);

  // Fetch complaints
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const { data } = await adminComplaintsAPI.getAll();

      // Sort complaints: unresolved first, then resolved
      const statusOrder = { pending: 1, "in-progress": 2, resolved: 3 };
      const sorted = data.sort((a, b) => {
        const aStatus = statusOrder[a.status?.toLowerCase()] || 4;
        const bStatus = statusOrder[b.status?.toLowerCase()] || 4;
        if (aStatus !== bStatus) return aStatus - bStatus;
        return new Date(a.createdAt) - new Date(b.createdAt); // oldest first
      });

      setComplaints(sorted);
    } catch (err) {
      console.error("Error fetching complaints:", err);
    } finally {
      setLoading(false);
    }
  };

  // Track user interactions to pause refresh during active use
  const handleUserInteraction = () => {
    setIsUserInteracting(true);
    setLastUserAction(Date.now());
    
    // Clear existing timeout
    if (interactionTimeoutRef.current) {
      clearTimeout(interactionTimeoutRef.current);
    }
    
    // Set user as non-interacting after 5 seconds of inactivity
    interactionTimeoutRef.current = setTimeout(() => {
      setIsUserInteracting(false);
    }, 5000);
  };

  // Smart auto-refresh with user interaction awareness
  useEffect(() => {
    fetchComplaints();
    
    const startInterval = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      intervalRef.current = setInterval(() => {
        // Only refresh if user isn't actively interacting
        if (!isUserInteracting) {
          console.log('Auto-refreshing complaints...');
          fetchComplaints();
        } else {
          console.log('Skipping refresh - user is interacting');
        }
      }, 10000); // Still 10 seconds, but smarter
    };

    startInterval();

    // Track user interactions
    const interactionEvents = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];
    
    interactionEvents.forEach(event => {
      document.addEventListener(event, handleUserInteraction, { passive: true });
    });

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (interactionTimeoutRef.current) {
        clearTimeout(interactionTimeoutRef.current);
      }
      interactionEvents.forEach(event => {
        document.removeEventListener(event, handleUserInteraction);
      });
    };
  }, [isUserInteracting]); // Re-run when interaction state changes

  const updateStatus = async (id, status) => {
    handleUserInteraction(); // Mark as user action
    
    try {
      if (status === "resolved") {
        const complaint = complaints.find((c) => c._id === id);
        setResolveModal({ show: true, complaint });
        return;
      }
      await adminComplaintsAPI.updateStatus(id, status);
      
      // Update locally immediately
      setComplaints(complaints.map((c) => (c._id === id ? { ...c, status } : c)));
      
      // Fetch fresh data after a short delay to ensure proper sorting
      setTimeout(fetchComplaints, 1000);
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  const handleResolveClick = (complaint) => {
    handleUserInteraction();
    setResolveModal({ show: true, complaint });
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResolvedImage(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleResolveConfirm = async () => {
    if (!resolveModal.complaint) return;
    handleUserInteraction();
    
    try {
      setResolving(true);
      const formData = new FormData();
      formData.append("status", "resolved");
      formData.append("resolvedNotes", resolvedNotes);
      if (resolvedImage) {
        formData.append("resolvedImage", resolvedImage);
      }
      
      const response = await adminComplaintsAPI.uploadResolvedImage(
        resolveModal.complaint._id,
        formData
      );
      
      setComplaints(
        complaints.map((c) =>
          c._id === resolveModal.complaint._id ? response.data.complaint : c
        )
      );
      
      setResolveModal({ show: false, complaint: null });
      setResolvedImage(null);
      setResolvedNotes("");
      setImagePreview(null);
      
      // Refresh to ensure proper sorting
      setTimeout(fetchComplaints, 1000);
    } catch (err) {
      console.error("Error resolving complaint:", err);
    } finally {
      setResolving(false);
    }
  };

  const handleResolveCancel = () => {
    setResolveModal({ show: false, complaint: null });
    setResolvedImage(null);
    setResolvedNotes("");
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  };

  const handleDeleteClick = (complaint) => {
    handleUserInteraction();
    setDeleteModal({ show: true, complaint });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.complaint) return;
    handleUserInteraction();
    
    try {
      setDeleting(true);
      await adminComplaintsAPI.delete(deleteModal.complaint._id);
      setComplaints(complaints.filter((c) => c._id !== deleteModal.complaint._id));
      setDeleteModal({ show: false, complaint: null });
      
      // Refresh after delete
      setTimeout(fetchComplaints, 500);
    } catch (err) {
      console.error("Error deleting complaint:", err);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ show: false, complaint: null });
  };

  // Manual refresh function
  const handleManualRefresh = () => {
    handleUserInteraction();
    fetchComplaints();
  };

  const getCategoryBadgeClass = (category) => {
    const categoryLower = category?.toLowerCase() || "";
    if (categoryLower.includes("infrastructure")) return "category-infrastructure";
    if (categoryLower.includes("sanitation")) return "category-sanitation";
    if (categoryLower.includes("traffic")) return "category-traffic";
    if (categoryLower.includes("utilities")) return "category-utilities";
    return "category-other";
  };

  const getStatusRowClass = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "status-pending";
      case "in-progress":
        return "status-progress";
      case "resolved":
        return "status-resolved";
      default:
        return "";
    }
  };

  const getComplaintStats = () => {
    const totalComplaints = complaints.length;
    const pendingCount = complaints.filter((c) => c.status?.toLowerCase() === "pending").length;
    const inProgressCount = complaints.filter((c) => c.status?.toLowerCase() === "in-progress").length;
    const resolvedCount = complaints.filter((c) => c.status?.toLowerCase() === "resolved").length;
    return { totalComplaints, pendingCount, inProgressCount, resolvedCount };
  };

  const getFilteredComplaints = () => {
    return complaints.filter((complaint) => {
      const matchesStatus = statusFilter === "all" || complaint.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || complaint.category === categoryFilter;
      return matchesStatus && matchesCategory;
    });
  };

  const getUniqueCategories = () => {
    const categories = complaints.map((c) => c.category).filter(Boolean);
    return [...new Set(categories)];
  };

  const stats = getComplaintStats();
  const filteredComplaints = getFilteredComplaints();
  const uniqueCategories = getUniqueCategories();

  if (loading) {
    return (
      <div className="admin-complaints-container">
        <h2>All Complaints</h2>
        <div className="loading-state">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-complaints-container">
      {/* Header with manual refresh option */}
      <div className="header-section">
        <h2>All Complaints</h2>
        <div className="refresh-info">
          <button 
            className="btn btn-outline refresh-btn" 
            onClick={handleManualRefresh}
            disabled={loading}
          >
            🔄 {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <small className="refresh-status">
            {isUserInteracting ? '⏸️ Auto-refresh paused' : '🔄 Auto-refresh active'}
          </small>
        </div>
      </div>

      {/* Stats */}
      <div className="complaints-stats">
        <div className="complaints-stat-card">
          <div className="complaints-stat-number">{stats.totalComplaints}</div>
          <div className="complaints-stat-label">Total</div>
        </div>
        <div className="complaints-stat-card">
          <div className="complaints-stat-number">{stats.pendingCount}</div>
          <div className="complaints-stat-label">Pending</div>
        </div>
        <div className="complaints-stat-card">
          <div className="complaints-stat-number">{stats.inProgressCount}</div>
          <div className="complaints-stat-label">In Progress</div>
        </div>
        <div className="complaints-stat-card">
          <div className="complaints-stat-number">{stats.resolvedCount}</div>
          <div className="complaints-stat-label">Resolved</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-row">
          <div className="filter">
            <div className="filter-icon">📊</div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div className="filter">
            <div className="filter-icon">🏷</div>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All categories</option>
              {uniqueCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      {filteredComplaints.length === 0 ? (
        <div className="empty-state">
          <p>No complaints found matching the selected filters</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="admin-complaints-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>ML Category</th>
                <th>Created By</th>
                <th>Status</th>
                <th>Resolved Info</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.map((complaint) => (
                <tr key={complaint._id} className={getStatusRowClass(complaint.status)}>
                  <td>
                    <div
                      className="complaint-title"
                      onClick={() => console.log("View complaint:", complaint._id)}
                      title="Click to view details"
                    >
                      {complaint.title}
                    </div>
                  </td>
                  <td>
                    <span className={`category-badge ${getCategoryBadgeClass(complaint.category)}`}>
                      {complaint.category || "Other"}
                    </span>
                  </td>
                  <td>
                    <span className={`category-badge ${getCategoryBadgeClass(complaint.mlCategory)}`}>
                      {complaint.mlCategory || "Other"}
                    </span>
                  </td>
                  <td>
                    <span className="user-name">{complaint.createdBy?.name || "Unknown"}</span>
                  </td>
                  <td>
                    <select
                      className="status-select"
                      value={complaint.status || "pending"}
                      onChange={(e) => updateStatus(complaint._id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>
                  <td>
                    {complaint.status === "resolved" && (
                      <div className="resolved-info">
                        {complaint.resolvedImageUrl && (
                          <div className="resolved-image-thumb">
                            <img
                              src={complaint.resolvedImageUrl}
                              alt="Resolved"
                              onClick={() => window.open(complaint.resolvedImageUrl, "_blank")}
                            />
                          </div>
                        )}
                        {complaint.resolvedDate && (
                          <div className="resolved-date">
                            {new Date(complaint.resolvedDate).toLocaleDateString()}
                          </div>
                        )}
                        {complaint.resolvedBy?.name && (
                          <div className="resolved-by">by {complaint.resolvedBy.name}</div>
                        )}
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="actions-cell">
                      {complaint.status !== "resolved" && (
                        <button
                          className="resolve-btn"
                          onClick={() => handleResolveClick(complaint)}
                        >
                          ✅ Resolve
                        </button>
                      )}
                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteClick(complaint)}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Resolve Modal */}
      {resolveModal.show && (
        <div className="resolve-modal-overlay">
          <div className="resolve-modal">
            <div className="resolve-modal-content">
              <h3>Resolve Complaint</h3>
              <p>
                Mark complaint <strong>"{resolveModal.complaint?.title}"</strong> as resolved.
              </p>

              <div className="resolve-form">
                <div className="form-group">
                  <label htmlFor="resolved-image">Upload resolved image (optional):</label>
                  <input
                    id="resolved-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="file-input"
                  />
                  {imagePreview && (
                    <div className="image-preview">
                      <img src={imagePreview} alt="Preview" />
                      <button
                        type="button"
                        className="remove-image"
                        onClick={() => {
                          setResolvedImage(null);
                          setImagePreview(null);
                        }}
                      >
                        ❌
                      </button>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="resolved-notes">Resolution notes (optional):</label>
                  <textarea
                    id="resolved-notes"
                    value={resolvedNotes}
                    onChange={(e) => setResolvedNotes(e.target.value)}
                    placeholder="Add any notes..."
                    rows="3"
                    className="notes-textarea"
                  />
                </div>
              </div>

              <div className="resolve-modal-actions">
                <button 
                  className="btn btn-outline" 
                  onClick={handleResolveCancel} 
                  disabled={resolving}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-success" 
                  onClick={handleResolveConfirm} 
                  disabled={resolving}
                >
                  {resolving ? "Resolving..." : "✅ Mark as Resolved"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal.show && (
        <div className="delete-modal-overlay">
          <div className="delete-modal">
            <div className="delete-modal-content">
              <h3>Delete Complaint</h3>
              <p>
                Are you sure you want to delete complaint{" "}
                <strong>"{deleteModal.complaint?.title}"</strong>? This cannot be undone.
              </p>
              <div className="delete-modal-actions">
                <button 
                  className="btn btn-outline" 
                  onClick={handleDeleteCancel} 
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={handleDeleteConfirm} 
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "🗑 Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminComplaints;