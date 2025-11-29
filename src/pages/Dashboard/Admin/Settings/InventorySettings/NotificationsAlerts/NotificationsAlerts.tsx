import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import "./NotificationsAlerts.scss";
import {
  InventorySettingsPayload,
  InventorySettingsData,
  DynamicObject,
} from "../InventorySettings";
import { Check as CheckIcon } from "@mui/icons-material";

interface NotificationsAlertsProps {
  settings: InventorySettingsData["notificationsAndAlerts"] | undefined;
  onSave: (data: Partial<InventorySettingsPayload>) => void;
}

const NotificationsAlerts: React.FC<NotificationsAlertsProps> = ({
  settings,
  onSave,
}) => {
  const [lowStockAlerts, setLowStockAlerts] = useState(70);
  const [alertsSendTo, setAlertsSendTo] = useState("Admin");
  const [expiryAlerts, setExpiryAlerts] = useState(10);
  const [orderUpdates, setOrderUpdates] = useState<DynamicObject>({});

  useEffect(() => {
    if (settings?.lowStockAlerts) {
      setLowStockAlerts(Number(settings.lowStockAlerts?.replace("%", "")));
    }
    if (settings?.alertsSendTo) {
      setAlertsSendTo(settings.alertsSendTo);
    }
    if (settings?.expiryAlertsDays) {
      setExpiryAlerts(settings.expiryAlertsDays);
    }
    if (settings?.orderUpdatesAlerts) {
      setOrderUpdates(settings.orderUpdatesAlerts);
    }
  }, [settings]);

  const handleSliderChange = (_event: Event, newValue: number | number[]) => {
    setLowStockAlerts(newValue as number);
  };

  const handleSendToChange = (event: SelectChangeEvent) => {
    setAlertsSendTo(event.target.value as string);
  };

  const handleExpiryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setExpiryAlerts(Number(event.target.value));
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
      lowStockThreshold: lowStockAlerts,
      alertRole: alertsSendTo,
      expiryAlertDays: expiryAlerts,
      orderAlerts: orderUpdates,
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
                  rail: "MuiSlider-rail",
                  track: "MuiSlider-track",
                  thumb: "MuiSlider-thumb",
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
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="manager">Manager</MenuItem>
                  <MenuItem value="staff">Staff</MenuItem>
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
              {Object.entries(orderUpdates)
                .reduce((rows: [string, boolean][][], item, index) => {
                  const rowIndex = Math.floor(index / 2);
                  if (!rows[rowIndex]) rows[rowIndex] = [];
                  rows[rowIndex].push(item as [string, boolean]);
                  return rows;
                }, [])
                .map((row, i) => (
                  <Box key={i} className="alert-checkbox-row">
                    {row.map(([label, value]) => (
                      <FormControlLabel
                        key={label}
                        control={
                          <Checkbox
                            checked={Boolean(value)}
                            onChange={handleOrderUpdatesChange}
                            name={label}
                          />
                        }
                        label={label}
                      />
                    ))}
                  </Box>
                ))}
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
