// useAlert.js - Custom hook for managing alerts
import { useState } from 'react';

export const useAlert = () => {
  const [alert, setAlert] = useState({
    show: false,
    type: 'info',
    message: ''
  });

  const [toast, setToast] = useState({
    show: false,
    type: 'info',
    message: ''
  });

  // Show modal alert
  const showAlert = (type, message) => {
    setAlert({
      show: true,
      type,
      message
    });
  };

  // Show toast notification
  const showToast = (type, message) => {
    setToast({
      show: true,
      type,
      message
    });
  };

  // Close modal alert
  const closeAlert = () => {
    setAlert({
      ...alert,
      show: false
    });
  };

  // Close toast
  const closeToast = () => {
    setToast({
      ...toast,
      show: false
    });
  };

  // Convenience methods
  const showSuccess = (message) => showAlert('success', message);
  const showError = (message) => showAlert('error', message);
  const showInfo = (message) => showAlert('info', message);

  const showSuccessToast = (message) => showToast('success', message);
  const showErrorToast = (message) => showToast('error', message);

  return {
    alert,
    toast,
    showAlert,
    showToast,
    closeAlert,
    closeToast,
    showSuccess,
    showError,
    showInfo,
    showSuccessToast,
    showErrorToast
  };
};