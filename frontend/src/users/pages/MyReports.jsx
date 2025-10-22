// Enhanced MyReports component with fixed image modal functionality
import React, { useState, useEffect } from "react";
import "../styles/MyReports.css";
import { complaintsAPI } from "../../api"; // Your existing API
import {
  FaSearch,
  FaFilter,
  FaClock,
  FaTools,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUser,
  FaComment,
  FaEye,
  FaTrash,
  FaEdit,
  FaImage,
  FaTimes
} from "react-icons/fa";
import { Alert, ToastAlert } from "./Alert";
import { useAlert } from "./useAlert";

function MyReports() {
  const [reports, setReports] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageModal, setImageModal] = useState(null);
  const { alert, toast, showError, showSuccessToast, showErrorToast, closeAlert, closeToast } = useAlert();

  useEffect(() => {
    const fetchReports = async () => {
      try {
        console.log("🔍 Fetching user reports...");
        const res = await complaintsAPI.getMine();
        console.log("📊 Raw API Response:", res.data);
        
        // Map backend field names to frontend expected names
        const processedReports = res.data.map((report, index) => {
          // Create mapped report object
          const mappedReport = {
            ...report,
            // Map backend field names to frontend expectations
            resolvedImage: report.resolvedImageUrl || report.resolvedImage || null,
            resolvedAt: report.resolvedDate || report.resolvedAt || null,
            adminComment: report.resolvedNotes || report.adminComment || null
          };
          
          console.log(`📋 Report ${index + 1} [${report._id}]:`, {
            title: report.title,
            status: report.status,
            // Show both original and mapped values
            original: {
              resolvedImageUrl: report.resolvedImageUrl,
              resolvedDate: report.resolvedDate,
              resolvedNotes: report.resolvedNotes
            },
            mapped: {
              resolvedImage: mappedReport.resolvedImage,
              resolvedAt: mappedReport.resolvedAt,
              adminComment: mappedReport.adminComment
            },
            hasResolvedData: !!(mappedReport.resolvedImage || mappedReport.resolvedAt || mappedReport.adminComment)
          });
          
          // Ensure image URLs are absolute
          if (mappedReport.resolvedImage && !mappedReport.resolvedImage.startsWith('http')) {
            const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
            mappedReport.resolvedImage = `${baseUrl}${mappedReport.resolvedImage.startsWith('/') ? '' : '/'}${mappedReport.resolvedImage}`;
            console.log(`🔗 Converted image URL to: ${mappedReport.resolvedImage}`);
          }
          
          return mappedReport;
        });
        
        setReports(processedReports);
        
        // Summary log
        const resolvedCount = processedReports.filter(r => r.status === 'resolved').length;
        const resolvedWithImages = processedReports.filter(r => r.status === 'resolved' && r.resolvedImage).length;
        console.log(`📈 Summary: ${resolvedCount} resolved reports, ${resolvedWithImages} with images`);
        
      } catch (err) {
        console.error("❌ Failed to fetch complaints:", err);
        showErrorToast("Failed to load reports. Please try again.");
      }
    };
    
    fetchReports();
  }, [showErrorToast]);

  // Enhanced function to fetch detailed report data with field mapping
  const fetchDetailedReport = async (reportId) => {
    try {
      console.log(`Fetching detailed data for report: ${reportId}`);
      const res = await complaintsAPI.getById(reportId);
      console.log(`Raw detailed report data:`, res.data);
      
      // Map the detailed report fields as well
      const mappedDetailedReport = {
        ...res.data,
        resolvedImage: res.data.resolvedImageUrl || res.data.resolvedImage || null,
        resolvedAt: res.data.resolvedDate || res.data.resolvedAt || null,
        adminComment: res.data.resolvedNotes || res.data.adminComment || null
      };
      
      console.log(`Mapped detailed report data:`, {
        resolvedImage: mappedDetailedReport.resolvedImage,
        resolvedAt: mappedDetailedReport.resolvedAt,
        adminComment: mappedDetailedReport.adminComment
      });
      
      return mappedDetailedReport;
    } catch (err) {
      console.error("Failed to fetch detailed report:", err);
      return null;
    }
  };

  // Enhanced issue selection with detailed data fetch
  const handleIssueSelect = async (report) => {
    if (selectedIssue?._id === report._id) {
      setSelectedIssue(null);
      return;
    }

    // If this is a resolved report and we don't have resolved data, fetch details
    if (report.status === 'resolved' && !report.resolvedImage && !report.adminComment) {
      console.log(`🔄 Fetching missing resolved data for: ${report.title}`);
      const detailedReport = await fetchDetailedReport(report._id);
      if (detailedReport) {
        // Update the report in our local state
        const updatedReports = reports.map(r => 
          r._id === report._id ? { ...r, ...detailedReport } : r
        );
        setReports(updatedReports);
        setSelectedIssue({ ...report, ...detailedReport });
        return;
      }
    }

    setSelectedIssue(report);
  };

  // Delete complaint function
  const handleDeleteComplaint = async (complaintId) => {
    setLoading(true);
    try {
      await complaintsAPI.delete(complaintId);
      
      // Remove from local state
      setReports(reports.filter(report => report._id !== complaintId));
      
      // Close expanded view if this was the selected issue
      if (selectedIssue?._id === complaintId) {
        setSelectedIssue(null);
      }
      
      // Close delete confirmation
      setDeleteConfirm(null);
      
      // Show success message
      showSuccessToast("Complaint deleted successfully!");
      
    } catch (err) {
      console.error("Failed to delete complaint:", err);
      showError(err.response?.data?.message || "Failed to delete complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Confirm delete function
  const confirmDelete = (report) => {
    setDeleteConfirm(report);
  };

  // Cancel delete
  const cancelDelete = () => {
    setDeleteConfirm(null);
  };

  // FIXED: Open image modal with proper event handling
  const openImageModal = (imageUrl, event) => {
    // Prevent event bubbling to avoid conflicts
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    console.log(`🖼️ Opening image modal for: ${imageUrl}`);
    setImageModal(imageUrl);
  };

  // Close image modal
  const closeImageModal = () => {
    setImageModal(null);
  };

  const stats = {
    total: reports.length,
    pending: reports.filter((r) => r.status === "pending").length,
    inProgress: reports.filter((r) => r.status === "in-progress").length,
    resolved: reports.filter((r) => r.status === "resolved").length,
  };

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || report.status === statusFilter;

    const matchesCategory =
      categoryFilter === "all" || report.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const StatusBadge = ({ status }) => {
    const statusConfig = {
      pending: { label: "PENDING", class: "status-pending", icon: <FaClock /> },
      "in-progress": {
        label: "IN PROGRESS",
        class: "status-progress",
        icon: <FaTools />,
      },
      resolved: {
        label: "RESOLVED",
        class: "status-resolved",
        icon: <FaCheckCircle />,
      },
    };

    const config = statusConfig[status] || {
      label: status,
      class: "status-pending",
      icon: <FaClock />,
    };

    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  return (
    <>
      <div className="myreports-container">
        <h1>My Issue Reports</h1>
        <p className="subtitle">
          Track the status and progress of all your submitted civic issue reports
        </p>

        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total Reports</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.inProgress}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.resolved}</div>
            <div className="stat-label">Resolved</div>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by issue title, ID, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <div className="filter">
              <FaFilter className="filter-icon" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="filter">
              <FaFilter className="filter-icon" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="Public Safety">Public Safety</option>
                <option value="Water Supply">Water Supply</option>
                <option value="Waste Management">Waste Management</option>
              </select>
            </div>
          </div>
        </div>

        <div className="reports-list">
          {filteredReports.map((report) => (
            <div
              key={report._id}
              className={`report-card ${
                selectedIssue?._id === report._id ? "active" : ""
              }`}
            >
              <div className="report-header">
                <div className="report-title-row">
                  <h3 onClick={() => handleIssueSelect(report)}>
                    {report.title}
                  </h3>
                  <div className="report-actions">
                    <button 
                      className="action-btn edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        showSuccessToast("Edit functionality coming soon!");
                      }}
                      title="Edit complaint"
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        confirmDelete(report);
                      }}
                      title="Delete complaint"
                      disabled={loading}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
                <div className="report-meta">
                  <span className="report-category">{report.category}</span>
                  {/* FIXED: Show resolved image indicator with click handler */}
                  {report.status === "resolved" && report.resolvedImage && (
                    <span 
                      className="resolved-image-indicator"
                      onClick={(e) => openImageModal(report.resolvedImage, e)}
                      title="Click to view resolution photo"
                    >
                      <FaImage />
                      Resolution Photo Available
                    </span>
                  )}
                </div>
              </div>

              <div className="report-status">
                <StatusBadge status={report.status} />
              </div>

              {selectedIssue?._id === report._id && (
                <div className="report-details">
                  <div className="issue-details">
                    <h4>Issue Details</h4>
                    <div className="detail-item">
                      <FaMapMarkerAlt />
                      <span>Location: {report.location}</span>
                    </div>
                    <div className="detail-item">
                      <FaCalendarAlt />
                      <span>
                        Submitted:{" "}
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="detail-item">
                      <FaUser />
                      <span>Reported By: {report.createdBy?.name}</span>
                    </div>
                    
                    {/* Show resolved date if available */}
                    {report.status === "resolved" && report.resolvedAt && (
                      <div className="detail-item">
                        <FaCheckCircle />
                        <span>
                          Resolved: {new Date(report.resolvedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {/* Show admin comment if available */}
                    {report.adminComment && (
                      <div className="admin-comment">
                        <h5>Admin Response:</h5>
                        <p>{report.adminComment}</p>
                      </div>
                    )}

                    {/* FIXED: Show resolved image with proper click handlers */}
                    {report.status === "resolved" && report.resolvedImage && (
                      <div className="resolved-image-section">
                        <h5>Resolution Photo:</h5>
                        <div className="resolved-image-container">
                          <img 
                            src={report.resolvedImage} 
                            alt="Resolution photo"
                            className="resolved-image-thumbnail"
                            onClick={(e) => openImageModal(report.resolvedImage, e)}
                            onError={(e) => {
                              console.error("❌ Image failed to load:", {
                                url: report.resolvedImage,
                                error: e.type
                              });
                              e.target.style.opacity = '0.5';
                              e.target.style.border = '2px solid #ef4444';
                              showErrorToast("Failed to load resolution image.");
                            }}
                            onLoad={(e) => {
                              console.log("✅ Image loaded successfully:", report.resolvedImage);
                              e.target.style.border = '2px solid #10b981';
                            }}
                          />
                          <button 
                            className="view-full-image-btn"
                            onClick={(e) => openImageModal(report.resolvedImage, e)}
                          >
                            <FaEye />
                            View Full Size
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Show message if resolved but no additional data */}
                    {report.status === "resolved" && !report.resolvedImage && !report.adminComment && !report.resolvedAt && (
                      <div className="no-resolution-data">
                        <p style={{ color: '#64748b', fontStyle: 'italic', margin: '15px 0' }}>
                          This issue has been marked as resolved, but no additional resolution details are available.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="action-buttons">
                    <button className="btn btn-outline">
                      <FaComment />
                      Add Comment
                    </button>
                    <button className="btn btn-primary">
                      <FaEye />
                      View Full Details
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {filteredReports.length === 0 && (
            <div className="empty-state">
              No complaints found.
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="delete-modal-overlay" onClick={cancelDelete}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-content">
              <h3>Delete Complaint</h3>
              <p>
                Are you sure you want to delete "<strong>{deleteConfirm.title}</strong>"? 
                This action cannot be undone.
              </p>
              <div className="delete-modal-actions">
                <button 
                  className="btn btn-outline"
                  onClick={cancelDelete}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => handleDeleteComplaint(deleteConfirm._id)}
                  disabled={loading}
                >
                  <FaTrash />
                  {loading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FIXED: Enhanced Image Modal with proper event handling */}
      {imageModal && (
        <div 
          className="image-modal-overlay" 
          onClick={closeImageModal}
        >
          <div className="image-modal" onClick={(e) => e.stopPropagation()}>
            <button 
              className="image-modal-close" 
              onClick={closeImageModal}
              aria-label="Close image"
            >
              <FaTimes />
            </button>
            <img 
              src={imageModal} 
              alt="Resolution photo - full size" 
              className="image-modal-content"
              onError={(e) => {
                console.error("❌ Modal image failed to load:", imageModal);
                showErrorToast("Cannot display full-size image.");
                closeImageModal();
              }}
              onLoad={() => {
                console.log("✅ Modal image loaded successfully");
              }}
            />
          </div>
        </div>
      )}

      {/* Custom Alert Components */}
      <Alert 
        type={alert.type}
        message={alert.message}
        show={alert.show}
        onClose={closeAlert}
      />
      
      <ToastAlert
        type={toast.type}
        message={toast.message}
        show={toast.show}
        onClose={closeToast}
      />
    </>
  );
}

export default MyReports;