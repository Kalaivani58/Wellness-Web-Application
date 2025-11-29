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
import './MdRescheduleSettingsCard.scss';

const MdRescheduleSettingsCard :React.FC = () => {
  const [isReschedulingEnabled, setIsReschedulingEnabled] = useState(true);
  const [rescheduleUntilHours, setRescheduleUntilHours] = useState<number | string>(5);
  const [maxReschedules, setMaxReschedules] = useState<number | string>(1);

  return (
    <Box className="md-resettings-outer-card-container">
      <Card className="md-resettings-card">
        <Box className="md-resettings-card-header">
          <Typography variant="h6" component="div" className="md-resettings-header-title">
            Reschedule Settings
          </Typography>
        </Box>
        <CardContent className="md-resettings-card-content">

          <Box className="md-resettings-setting-row">
            <Typography variant="body1" className="md-resettings-setting-label">
              Enable Rescheduling
            </Typography>
            <Switch
              className="md-resettings-custom-switch"
              checked={isReschedulingEnabled}
              onChange={(e) => setIsReschedulingEnabled(e.target.checked)}
            />
          </Box>
          
          <hr className="md-resettings-divider" />

          <Box className="md-resettings-setting-row">
            <Typography variant="body1" className="md-resettings-setting-label">
              Reschedule Allowed Until
            </Typography>
            <Box className="md-resettings-setting-value-group">
              <Typography variant="body1" className="md-resettings-adornment-text">
                Before
              </Typography>
              <TextField
                className="md-resettings-limit-input"
                variant="outlined"
                type="number"
                value={rescheduleUntilHours}
                onChange={(e) => setRescheduleUntilHours(e.target.value)}
                InputProps={{
                  inputProps: {
                    min: 0,
                  },
                  endAdornment: (
                    <InputAdornment position="end" className="md-resettings-input-adornment">
                      <Typography variant="body1" className="md-resettings-adornment-text">
                        Hours
                      </Typography>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Box>
          
          <hr className="md-resettings-divider" />
          
          <Box className="md-resettings-setting-row">
            <Typography variant="body1" className="md-resettings-setting-label">
              Maximum Reschedules Per Booking
            </Typography>
            <TextField
              className="md-resettings-limit-input"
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

export default MdRescheduleSettingsCard;