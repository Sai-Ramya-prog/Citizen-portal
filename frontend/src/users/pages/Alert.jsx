// Alert.jsx - Custom Alert Component
import React from 'react';
import "../styles/Alert.css";
const Alert = ({ type, message, onClose, show }) => {
  if (!show) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <svg className="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'error':
        return (
          <svg className="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'info':
        return (
          <svg className="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* Overlay */}
      <div className="alert-overlay" onClick={onClose}></div>
      
      {/* Modal Alert */}
      <div className={`alert-modal alert-${type}`}>
        <div className="alert-content">
          <div className="alert-header">
            <div className="alert-icon-container">
              {getIcon()}
            </div>
            <h3 className="alert-title">
              {type === 'success' && 'Success!'}
              {type === 'error' && 'Error!'}
              {type === 'info' && 'Information'}
            </h3>
          </div>
          <p className="alert-message">{message}</p>
          <div className="alert-actions">
            <button className="alert-btn" onClick={onClose}>
              OK
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

// Toast Alert Component (like the green notification)
const ToastAlert = ({ type, message, show, onClose }) => {
  React.useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000); // Auto close after 4 seconds
      
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <svg className="toast-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'error':
        return (
          <svg className="toast-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`toast-alert toast-${type} ${show ? 'toast-show' : ''}`}>
      <div className="toast-content">
        <div className="toast-icon-container">
          {getIcon()}
        </div>
        <span className="toast-message">{message}</span>
        <button className="toast-close" onClick={onClose}>
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6m0-12L6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export { Alert, ToastAlert };