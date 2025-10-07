import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import GroupIcon from '@mui/icons-material/Group';
import BoltIcon from '@mui/icons-material/Bolt';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import './VendorPerformanceOverview.scss';
import vendor from '../../../../../../assets/media/gif/vendor.gif';

const VendorPerformanceOverview: React.FC = () => {
  return (
    <Card className="vendor-card">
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
              248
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
                214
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
                34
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
              214
            </Typography>
          </Box>
          <Box className="verification-divider"></Box>
          <Box className="verification-item">
            <CancelIcon className="not-verified-icon" />
            <Typography variant="caption" className="verification-label">
              Not Verified
            </Typography>
            <Typography variant="subtitle1" className="verification-value">
              34
            </Typography>
          </Box>
        </Box>
        
      </CardContent>
    </Card>
  );
};

export default VendorPerformanceOverview;