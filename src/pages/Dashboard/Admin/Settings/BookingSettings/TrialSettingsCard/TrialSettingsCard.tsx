import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Switch,
  TextField,
  Box,
} from '@mui/material';
import './TrialSettingsCard.scss';

const TrialSettingsCard = () => {
  const [isTrialEnabled, setIsTrialEnabled] = useState(true);
  const [trialLimit, setTrialLimit] = useState<number | string>(1);

  return (
    <Box className="trial-outer-card-container">
      <Card className="trial-settings-card">
        <Box className="card-header">
          <Typography variant="h6" component="div" className="header-title">
            Trial Settings
          </Typography>
        </Box>
        <CardContent className="trial-card-content">
          <Box className="setting-row">
            <Typography variant="body1" className="setting-label">
              Enable Trial
            </Typography>
            <Switch
              className="custom-switch"
              checked={isTrialEnabled}
              onChange={(e) => setIsTrialEnabled(e.target.checked)}
            />
          </Box>
          <Box className="divider" />
          <Box className="setting-row">
            <Typography variant="body1" className="setting-label">
              Trial Limit per Member
            </Typography>
            <TextField
              className="limit-input"
              variant="outlined"
              type="number"
              value={trialLimit}
              onChange={(e) => setTrialLimit(e.target.value)}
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

export default TrialSettingsCard;