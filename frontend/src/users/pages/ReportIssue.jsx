import React, { useState } from "react";
import { complaintsAPI } from "../../api";
import "../styles/ReportIssue.css";
import { Alert, ToastAlert } from "./Alert";
import { useAlert } from "./useAlert";
import {
  FaTrash,
  FaRoad,
  FaLightbulb,
  FaTint,
  FaBolt,
  FaWater,
  FaTrafficLight,
  FaTree,
  FaShieldAlt,
  FaEllipsisH,
  FaMapMarkerAlt,
} from "react-icons/fa";

function ReportIssue() {
  const [category, setCategory] = useState("");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [severity, setSeverity] = useState("LOW");
  const [media, setMedia] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  // Custom alerts hook
  const { alert, toast, showSuccess, showError, showSuccessToast, showErrorToast, closeAlert, closeToast } = useAlert();

  const categories = [
    { value: "Garbage Collection", label: "Garbage Collection", icon: <FaTrash /> },
    { value: "Pothole/Road Repair", label: "Pothole/Road Repair", icon: <FaRoad /> },
    { value: "Street Lighting", label: "Street Lighting", icon: <FaLightbulb /> },
    { value: "Water Supply", label: "Water Supply", icon: <FaTint /> },
    { value: "Electricity", label: "Electricity", icon: <FaBolt /> },
    { value: "Drainage/Sewage", label: "Drainage/Sewage", icon: <FaWater /> },
    { value: "Traffic Signals", label: "Traffic Signals", icon: <FaTrafficLight /> },
    { value: "Parks & Environment", label: "Parks & Environment", icon: <FaTree /> },
    { value: "Public Safety", label: "Public Safety", icon: <FaShieldAlt /> },
    { value: "Other", label: "Other", icon: <FaEllipsisH /> },
  ];

  // Reverse geocoding function - converts lat/lng to address
  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'CivicComplaintsApp/1.0'
          }
        }
      );
      
      if (!response.ok) {
        throw new Error('Geocoding service unavailable');
      }
      
      const data = await response.json();
      
      if (data && data.display_name) {
        return data.display_name;
      } else {
        // Fallback to coordinates if no address found
        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      }
    } catch (error) {
      console.error("Nominatim geocoding failed:", error);
      // Return coordinates as fallback
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }
  };

  // Get user's current location using browser geolocation
  const detectLocation = async () => {
    console.log("🎯 Detect location clicked");
    setLocationLoading(true);
    
    if (!navigator.geolocation) {
      console.log("❌ Geolocation not supported");
      showError("Geolocation is not supported by this browser.");
      setLocationLoading(false);
      return;
    }

    console.log("📍 Requesting geolocation...");
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          console.log("✅ Location detected:", latitude, longitude);
          
          // Get human-readable address
          console.log("🔍 Getting address...");
          const address = await reverseGeocode(latitude, longitude);
          console.log("🏠 Address found:", address);
          
          setLocation(address);
          showSuccessToast("Location detected successfully!");
          
        } catch (error) {
          console.error("❌ Error getting address:", error);
          // Fallback: Just use coordinates
          const coords = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
          console.log("📌 Using coordinates as fallback:", coords);
          setLocation(coords);
          showSuccessToast("Location coordinates detected!");
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error("❌ Geolocation error:", error);
        console.log("Error code:", error.code);
        console.log("Error message:", error.message);
        
        let errorMessage = "Unable to detect location.";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied. Please enable location services and try again.";
            console.log("🚫 Permission denied");
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information unavailable. Please enter your location manually.";
            console.log("📍 Position unavailable");
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out. Please try again.";
            console.log("⏰ Request timeout");
            break;
          default:
            errorMessage = "An unknown error occurred while detecting location.";
            console.log("❓ Unknown error");
            break;
        }
        
        showError(errorMessage);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000
      }
    );
  };

  const handleSelect = (value) => {
    setCategory(value);
    setOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation with custom error alert
    if (!category) {
      showError("Please select a category before submitting.");
      return;
    }

    if (!title.trim()) {
      showError("Please enter an issue title.");
      return;
    }

    if (!description.trim()) {
      showError("Please provide a detailed description.");
      return;
    }

    if (!location.trim()) {
      showError("Please enter a location or use the detect button.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("category", category);
    formData.append("location", location.trim());
    formData.append("severity", severity);
    if (media) formData.append("media", media);

    try {
      setLoading(true);

      // Debug log: check token before request
      const token = localStorage.getItem("token");
      console.log("Token from localStorage:", token);

      const res = await complaintsAPI.create(formData);
      console.log("Complaint submitted:", res.data);

      // Success - show toast notification
      showSuccessToast("Complaint submitted successfully!");

      // Reset form after successful submission
      setTitle("");
      setDescription("");
      setCategory("");
      setLocation("");
      setSeverity("LOW");
      setMedia(null);
      
    } catch (err) {
      console.error("Submit error:", err);
      
      // Error - show modal alert for more visibility
      const errorMessage = err.response?.data?.message || "Failed to submit complaint. Please try again.";
      showError(errorMessage);
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="report-page">
        <h1>Report a Civic Issue</h1>
        <p className="subtitle">
          Help us improve your community by reporting civic issues. All reports are
          directly routed to relevant government departments.
        </p>

        <form className="issue-form" onSubmit={handleSubmit}>
          {/* Category */}
          <label>Category *</label>
          <div className="custom-dropdown">
            <div className="dropdown-header" onClick={() => setOpen(!open)}>
              {category ? (
                <>
                  {categories.find((c) => c.value === category)?.icon}
                  <span>{category}</span>
                </>
              ) : (
                <span className="placeholder">Select issue category</span>
              )}
            </div>
            {open && (
              <ul className="dropdown-list">
                {categories.map((cat) => (
                  <li key={cat.value} onClick={() => handleSelect(cat.value)}>
                    {cat.icon}
                    <span>{cat.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Title */}
          <label>Issue Title *</label>
          <input
            type="text"
            placeholder="Brief description of the issue"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          {/* Description */}
          <label>Detailed Description *</label>
          <textarea
            placeholder="Provide detailed information about the issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          ></textarea>

          {/* Location */}
          <h3>Location Information</h3>
          <div className="location-box">
            <input
              type="text"
              placeholder="Enter address or landmark"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
            <button 
              type="button" 
              className="detect-btn" 
              onClick={detectLocation}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <>
                  <span className="spinner"></span>
                  Detecting...
                </>
              ) : (
                <>
                  <FaMapMarkerAlt />
                  Detect
                </>
              )}
            </button>
          </div>

          {/* Location Tips */}
          <div className="tips">
            <strong>Location Tips:</strong>
            <ul>
              <li>Click "Detect" to automatically get your current location</li>
              <li>Or enter a specific address, landmark, or area name</li>
              <li>Be as specific as possible for faster resolution</li>
            </ul>
          </div>

          {/* Severity */}
          <label>Severity</label>
          <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
            <option value="LOW">Low - Minor issue</option>
            <option value="MEDIUM">Medium - Moderate impact</option>
            <option value="HIGH">High - Urgent attention needed</option>
          </select>

          {/* Media Upload */}
          <label>Upload Evidence (optional)</label>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setMedia(e.target.files[0])}
          />
          {media && (
            <p>Selected: {media.name}</p>
          )}

          <div className="actions">
            <button 
              type="submit" 
              className="btn primary" 
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Complaint"}
            </button>
          </div>
        </form>
      </div>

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

export default ReportIssue;