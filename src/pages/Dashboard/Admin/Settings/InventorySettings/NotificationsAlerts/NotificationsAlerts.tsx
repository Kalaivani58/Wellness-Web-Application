import React, { useState, useEffect } from 'react';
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
  Button,
  SelectChangeEvent,
} from '@mui/material';
import './NotificationsAlerts.scss';
import { InventorySettingsData } from '../InventorySettings';
import { Check as CheckIcon } from '@mui/icons-material';

interface NotificationsAlertsProps {
  settings: any;
  onSave: (data: Partial<InventorySettingsData>) => void;
}

const NotificationsAlerts: React.FC<NotificationsAlertsProps> = ({
  settings,
  onSave,
}) => {
  const [lowStockAlerts, setLowStockAlerts] = useState(70);
  const [alertsSendTo, setAlertsSendTo] = useState('Admin');
  const [expiryAlerts, setExpiryAlerts] = useState('10');
  const [orderUpdates, setOrderUpdates] = useState({
    email: true,
    sms: true,
    whatsapp: true,
  });

  useEffect(() => {
    if (settings?.lowStock) {
      setLowStockAlerts(settings.lowStock);
    }
    if (settings?.sendTo) {
      setAlertsSendTo(settings.sendTo);
    }
    if (settings?.expiry) {
      setExpiryAlerts(settings.expiry);
    }
    if (settings?.orderUpdates) {
      setOrderUpdates(settings.orderUpdates);
    }
  }, [settings]);

  const handleSliderChange = (_event: Event, newValue: number | number[]) => {
    setLowStockAlerts(newValue as number);
  };

  const handleSendToChange = (event: SelectChangeEvent) => {
    setAlertsSendTo(event.target.value as string);
  };

  const handleExpiryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setExpiryAlerts(event.target.value);
  };

  const handleOrderUpdatesChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setOrderUpdates({
      ...orderUpdates,
      [event.target.name]: event.target.checked,
    });
  };

  const handleSaveClick = () => {
    onSave({
      notifications: {
        lowStock: lowStockAlerts,
        sendTo: alertsSendTo,
        expiry: expiryAlerts,
        orderUpdates: orderUpdates,
      },
    });
  };

  return (
    <Card className="alert-outer-card">
      <Box className="alert-inner-box">
        <Box className="alert-header">
          <Typography variant="h6" className="alert-header__title">
            Notifications & Alerts
          </Typography>
        </Box>
        <Box className="alert-content">
          <Box className="alert-section">
            <Typography variant="body1" className="alert-section__label">
              Low Stock Alerts
            </Typography>
            <Box className="alert-slider-container">
              <Slider
                value={lowStockAlerts}
                onChange={handleSliderChange}
                aria-labelledby="low-stock-slider"
                className="alert-custom-slider"
                valueLabelDisplay="on"
                classes={{
                  rail: 'MuiSlider-rail',
                  track: 'MuiSlider-track',
                  thumb: 'MuiSlider-thumb',
                }}
              />
              <Box className="alert-threshold-box">&lt;{lowStockAlerts}%</Box>
            </Box>
          </Box>

          <Divider className="alert-divider" />

          <Box className="alert-section">
            <Typography variant="body1" className="alert-section__label">
              Alerts Send To
            </Typography>
            <Box className="alert-item-right">
              <FormControl size="small" className="alert-select">
                <Select value={alertsSendTo} onChange={handleSendToChange}>
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Manager">Manager</MenuItem>
                  <MenuItem value="Staff">Staff</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          <Divider className="alert-divider" />

          <Box className="alert-section">
            <Typography variant="body1" className="alert-section__label">
              Expiry Alerts
            </Typography>
            <Box className="alert-item-right">
              <Box className="alert-expiry-container">
                <Typography className="alert-expiry-before-text">
                  Before
                </Typography>
                <Box className="styled-input-container">
                  <InputBase
                    value={expiryAlerts}
                    onChange={handleExpiryChange}
                    className="styled-input"
                  />
                  <span className="alert-expiry-days-text">Days</span>
                </Box>
              </Box>
            </Box>
          </Box>

          <Divider className="alert-divider" />

          <Box className="alert-section alert-section-checkbox">
            <Typography variant="body1" className="alert-section__label">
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
              </Box>
            </FormGroup>
          </Box>
        </Box>
      </Box>
      <Box className="card-save-button-container">
        <Button
          variant="contained"
          className="save-settings-button"
          onClick={handleSaveClick}
          startIcon={<CheckIcon />}
        >
          Save
        </Button>
      </Box>
    </Card>
  );
};

export default NotificationsAlerts;