import React, { useState } from 'react';
import {
  Card,
  Box,
  Typography,
  Select,
  MenuItem,
  Checkbox,
  Slider,
  Divider,
  FormControl,
  FormGroup,
  FormControlLabel,
  InputBase,
} from '@mui/material';
import './NotificationsAlerts.scss';

const NotificationsAlerts = () => {
  const [lowStockAlerts, setLowStockAlerts] = useState(50);
  const [alertsSendTo, setAlertsSendTo] = useState('Admin');
  const [expiryAlerts, setExpiryAlerts] = useState('10');
  const [orderUpdates, setOrderUpdates] = useState({
    email: true,
    sms: true,
    whatsapp: true,
    other: false,
  });

  const handleOrderUpdatesChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setOrderUpdates({
      ...orderUpdates,
      [event.target.name]: event.target.checked,
    });
  };

  const handleExpiryAlertsChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { value } = event.target;
    if (/^\d*$/.test(value)) {
      setExpiryAlerts(value);
    }
  };

  return (
    <Card className="alert-outer-card">
      <Box className="alert-inner-box">
        <Box className="alert-header">
          <Typography variant="subtitle1" className="alert-header__title">
            Notifications & Alerts
          </Typography>
        </Box>

        <Box className="alert-content">
          <Box className="alert-section">
            <Typography className="alert-section__label">
              Low Stock Alerts
            </Typography>
            <Box className="alert-slider-container">
              <Slider
                value={lowStockAlerts}
                onChange={(_, v) => setLowStockAlerts(v as number)}
                valueLabelDisplay="on"
                valueLabelFormat={(v) => `${v}%`}
                className="alert-custom-slider"
              />
              <Box className="alert-threshold-box">
                <strong>{`<${lowStockAlerts}%`}</strong>
              </Box>
            </Box>
          </Box>

          <Divider className="alert-divider" />

          <Box className="alert-section">
            <Typography className="alert-section__label">
              Alerts Send To
            </Typography>
            <Box className="alert-item-right">
              <FormControl size="small" variant="outlined">
                <Select
                  value={alertsSendTo}
                  onChange={(e) => setAlertsSendTo(e.target.value)}
                  className="alert-select"
                >
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Manager">Manager</MenuItem>
                  <MenuItem value="User">User</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          <Divider className="alert-divider" />

          <Box className="alert-section">
            <Typography className="alert-section__label">
              Expiry Alerts
            </Typography>
            <Box className="alert-item-right alert-expiry-container">
              <Typography className="alert-expiry-before-text">
                Before
              </Typography>
              <InputBase
                value={expiryAlerts}
                onChange={handleExpiryAlertsChange}
                type="number"
                className="styled-input"
                endAdornment={
                  <Typography className="alert-expiry-days-text">
                    Days
                  </Typography>
                }
              />
            </Box>
          </Box>

          <Divider className="alert-divider" />

          <Box className="alert-section">
            <Typography className="alert-section__label">
              Order Updates Alerts
            </Typography>
            <FormGroup className="alert-checkbox-group">
              <Box className="alert-checkbox-row">
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={orderUpdates.email}
                      onChange={handleOrderUpdatesChange}
                      name="email"
                    />
                  }
                  label="Email"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={orderUpdates.sms}
                      onChange={handleOrderUpdatesChange}
                      name="sms"
                    />
                  }
                  label="SMS"
                />
              </Box>
              <Box className="alert-checkbox-row">
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={orderUpdates.whatsapp}
                      onChange={handleOrderUpdatesChange}
                      name="whatsapp"
                    />
                  }
                  label="WhatsApp"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={orderUpdates.other}
                      onChange={handleOrderUpdatesChange}
                      name="other"
                    />
                  }
                  label="Other"
                />
              </Box>
            </FormGroup>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default NotificationsAlerts;