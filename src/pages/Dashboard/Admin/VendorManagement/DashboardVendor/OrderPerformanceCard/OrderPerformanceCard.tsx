import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Select,
  MenuItem,
  FormControl
} from '@mui/material';

import ReceiptIcon from '@mui/icons-material/Receipt';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import './OrderPerformanceCard.scss';
import Performance from '../../../../../../assets/media/gif/performance.gif';

import { apiGet } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

const OrderPerformanceCard: React.FC = () => {
  const [vendor, setVendor] = React.useState('Vendor');

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const fetchOrderPerformance = (params: any, callback: (data: any) => void) => {
    apiGet(`${API.GET_VENDOR_ORDER_PERFORMANCE_API}?${params}`)
      .then((res) => {
        if (res?.status?.code === 1000) {
          if (callback) callback(res.data);
        } else {
          showAlert(
            res?.status?.message || "Failed to fetch order performance.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while fetching order performance.", "error");
      });
  };

  return (
    <Card className="order-performance-card">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <CardContent className="order-card-content">
        <Box className="order-header">
          <Box className="order-title-wrapper">
            <Box className="title-gif-wrapper">
              <img src={Performance} alt="Performance" className="title-gif" />
            </Box>
            <Typography variant="subtitle1" className="order-title">
              Order Performance Overview
            </Typography>
          </Box>
        </Box>

        <Box className="vendor-dropdown-wrapper">
          <FormControl className="vendor-dropdown" size="small">
            <Select
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              IconComponent={KeyboardArrowDownIcon}
            >
              <MenuItem value="Vendor">Vendor</MenuItem>
              <MenuItem value="Vendor1">Vendor 1</MenuItem>
              <MenuItem value="Vendor2"> Vendor 2 </MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box className="top-cards">
          <Box className="metric-card">
            <Box className="metric-header">
              <ReceiptIcon className="metric-icon blue" />
              <Typography variant="caption" className="metric-label">
                Total Orders
              </Typography>
            </Box>
            <Typography variant="h6" className="metric-value">
              2,137
            </Typography>
          </Box>

          <Box className="metric-card">
            <Box className="metric-header">
              <EmojiEventsIcon className="metric-icon orange" />
              <Typography variant="caption" className="metric-label">
                On-Time Delivery %
              </Typography>
            </Box>
            <Typography variant="h6" className="metric-value">
              91%
            </Typography>
          </Box>
        </Box>

        <Box className="bottom-cards">
          <Box className="metric-card">
            <Box className="metric-header">
              <CheckCircleIcon className="metric-icon green" />
              <Typography variant="caption" className="metric-label">
                Order Accuracy %
              </Typography>
            </Box>
            <Typography variant="h6" className="metric-value">
              95%
            </Typography>
          </Box>

          <Box className="metric-card">
            <Box className="metric-header">
              <StarIcon className="metric-icon yellow" />
              <Typography variant="caption" className="metric-label">
                Avg Vendor Rating
              </Typography>
            </Box>
            <Typography variant="h6" className="metric-value">
              4.3 / 5
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default OrderPerformanceCard;