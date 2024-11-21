import React, { useEffect } from 'react';
import { Alert } from '@mui/material';
import './customAlert.css';

interface CustomAlertProps {
  message: string; 
  severity: 'error' | 'warning' | 'info' | 'success'; 
  isVisible: boolean; 
  onClose: () => void;
}

const CustomAlert: React.FC<CustomAlertProps> = ({ message, severity, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose(); // Close the alert after 5 seconds
      }, 3000);

      return () => clearTimeout(timer); // Cleanup on component unmount
    }
  }, [isVisible, onClose]); // Re-run the effect when visibility changes

  return (
    <div className={`alert-container ${isVisible ? 'visible' : ''}`}>
      <Alert
        severity={severity}
        style={{
          marginBottom: '0.5rem',
          padding: '1px 10px',
        }}
        onClose={onClose} // Close logic
      >
        {message}
      </Alert>
    </div>
  );
};

export default CustomAlert;
