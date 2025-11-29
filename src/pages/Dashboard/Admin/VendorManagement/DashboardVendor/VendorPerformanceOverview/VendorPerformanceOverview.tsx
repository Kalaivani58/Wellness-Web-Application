import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import GroupIcon from '@mui/icons-material/Group';
import BoltIcon from '@mui/icons-material/Bolt';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import './VendorPerformanceOverview.scss';
import vendor from '../../../../../../assets/media/gif/vendor.gif';

import { apiGet } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

interface PerformanceData {
  totalVendors: number;
  active: number;
  inactive: number;
  verified: number;
  notVerified: number;
}

const VendorPerformanceOverview: React.FC = () => {
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const [performanceData, setPerformanceData] = useState<PerformanceData>({
    totalVendors: 0,
    active: 0,
    inactive: 0,
    verified: 0,
    notVerified: 0,
  });

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const fetchVendorPerformance = (params: any, callback: (data: any) => void) => {
    apiGet(`${API.GET_VENDOR_PERFORMANCE_API}?${params}`)
      .then((res) => {
        if (res?.status?.code === 1000) {
          if (callback) callback(res.data);
        } else {
          showAlert(
            res?.status?.message || "Failed to fetch vendor performance.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while fetching vendor performance.", "error");
      });
  };

  useEffect(() => {
    const params = "";

    fetchVendorPerformance(params, (data: PerformanceData) => {
      setPerformanceData(data);
    });
  }, []);

  return (
    <Card className="vendor-card">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <CardContent className="vendor-card-content">
        <Box className="vendor-header">
          <Box className="vendor-title-wrapper">
            <Box className="title-gif-wrapper">
              <img src={vendor} alt="Vendor Performance" className="title-gif" />
            </Box>
            <Typography variant="subtitle1" className="vendor-title">
              Vendor Performance Overview
            </Typography>
          </Box>
        
        </Box>

        <Box className="top-cards">
          <Box className="info-card">
            <Box className="card-label">
              <GroupIcon className="label-icon total" />
              <Typography variant="caption" className="label-text">
                Total Vendors
              </Typography>
            </Box>
            <Typography variant="h5" className="card-value">
              {performanceData.totalVendors}
            </Typography>
          </Box>
          
      
          <Box className="info-card split-card">
            <Box className="split-section">
              <Box className="card-label">
                <BoltIcon className="label-icon active" />
                <Typography variant="caption" className="label-text">
                  Active
                </Typography>
              </Box>
              <Typography variant="h5" className="card-value">
                {performanceData.active}
              </Typography>
            </Box>
            <Box className="split-divider"></Box>
            <Box className="split-section">
              <Box className="card-label">
                <WarningAmberIcon className="label-icon inactive" />
                <Typography variant="caption" className="label-text">
                  Inactive
                </Typography>
              </Box>
              <Typography variant="h5" className="card-value">
                {performanceData.inactive}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box className="bottom-card">
          <Box className="verification-item">
            <CheckCircleIcon className="verified-icon" />
            <Typography variant="caption" className="verification-label">
              Verified
            </Typography>
            <Typography variant="subtitle1" className="verification-value">
              {performanceData.verified}
            </Typography>
          </Box>
          <Box className="verification-divider"></Box>
          <Box className="verification-item">
            <CancelIcon className="not-verified-icon" />
            <Typography variant="caption" className="verification-label">
              Not Verified
            </Typography>
            <Typography variant="subtitle1" className="verification-value">
              {performanceData.notVerified}
            </Typography>
          </Box>
        </Box>
        
      </CardContent>
    </Card>
  );
};

export default VendorPerformanceOverview;