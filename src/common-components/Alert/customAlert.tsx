import React, { useEffect } from "react";
import { Alert } from "@mui/material";
import "./customAlert.css";

interface CustomAlertProps {
  message: string;
  severity: "error" | "warning" | "info" | "success";
  isVisible: boolean;
  onClose: () => void;
}

const CustomAlert: React.FC<CustomAlertProps> = ({
  message,
  severity,
  isVisible,
  onClose,
}) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <div className={`alert-container ${isVisible ? "visible" : ""}`}>
      <Alert
        severity={severity}
        style={{
          marginBottom: "0.5rem",
          padding: "0.063rem 0.625rem",
        }}
        onClose={onClose}
      >
        {message}
      </Alert>
    </div>
  );
};

export default CustomAlert;
