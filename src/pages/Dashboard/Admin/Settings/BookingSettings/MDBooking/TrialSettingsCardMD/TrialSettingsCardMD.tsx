import  { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Switch,
  TextField,
  Box,
} from '@mui/material';
import './TrialSettingsCardMD.scss';

const TrialSettingsCardMD = () => {
  const [isTrialEnabled, setIsTrialEnabled] = useState(true);
  const [trialLimit, setTrialLimit] = useState<number | string>(1);

  return (
    <Box className="MDtrial-outer-card-container">
      <Card className="MDtrial-settings-card">
        <Box className="MDcard-header">
          <Typography variant="h6" component="div" className="MDheader-title">
            Trial Settings
          </Typography>
        </Box>
        <CardContent className="MDtrial-card-content">
          <Box className="MDsetting-row">
            <Typography variant="body1" className="MDsetting-label">
              Enable Trial
            </Typography>
            <Switch
              className="MDcustom-switch"
              checked={isTrialEnabled}
              onChange={(e) => setIsTrialEnabled(e.target.checked)}
            />
          </Box>
          <Box className="MDdivider" />
          <Box className="MDsetting-row">
            <Typography variant="body1" className="MDsetting-label">
              Trial Limit per Member
            </Typography>
            <TextField
              className="MDlimit-input"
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

export default TrialSettingsCardMD;