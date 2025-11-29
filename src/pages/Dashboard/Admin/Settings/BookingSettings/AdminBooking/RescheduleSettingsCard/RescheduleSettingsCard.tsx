import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Switch,
  TextField,
  Box,
  InputAdornment,
} from '@mui/material';
import './RescheduleSettingsCard.scss';

const RescheduleSettingsCard: React.FC = () => {
  const [isReschedulingEnabled, setIsReschedulingEnabled] = useState(true);
  const [rescheduleUntilHours, setRescheduleUntilHours] = useState<number | string>(5);
  const [maxReschedules, setMaxReschedules] = useState<number | string>(1);

  return (
    <Box className="resettings-outer-card-container">
      <Card className="resettings-card">
        <Box className="resettings-card-header">
          <Typography variant="h6" component="div" className="resettings-header-title">
            Reschedule Settings
          </Typography>
        </Box>
        <CardContent className="resettings-card-content">

          <Box className="resettings-setting-row">
            <Typography variant="body1" className="resettings-setting-label">
              Enable Rescheduling
            </Typography>
            <Switch
              className="resettings-custom-switch"
              checked={isReschedulingEnabled}
              onChange={(e) => setIsReschedulingEnabled(e.target.checked)}
            />
          </Box>
          
          <hr className="resettings-divider" />

          <Box className="resettings-setting-row">
            <Typography variant="body1" className="resettings-setting-label">
              Reschedule Allowed Until
            </Typography>
            <Box className="resettings-setting-value-group">
              <Typography variant="body1" className="resettings-adornment-text">
                Before
              </Typography>
              <TextField
                className="resettings-limit-input"
                variant="outlined"
                type="number"
                value={rescheduleUntilHours}
                onChange={(e) => setRescheduleUntilHours(e.target.value)}
                InputProps={{
                  inputProps: {
                    min: 0,
                  },
                  endAdornment: (
                    <InputAdornment position="end" className="resettings-input-adornment">
                      <Typography variant="body1" className="resettings-adornment-text">
                        Hours
                      </Typography>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Box>
          
          <hr className="resettings-divider" />
          
          <Box className="resettings-setting-row">
            <Typography variant="body1" className="resettings-setting-label">
              Maximum Reschedules Per Booking
            </Typography>
            <TextField
              className="resettings-limit-input"
              variant="outlined"
              type="number"
              value={maxReschedules}
              onChange={(e) => setMaxReschedules(e.target.value)}
              InputProps={{
                inputProps: {
                  min: 0,
                },
              }}
            />
          </Box>
          
        </CardContent>
      </Card>
    </Box>
  );
};

export default RescheduleSettingsCard;