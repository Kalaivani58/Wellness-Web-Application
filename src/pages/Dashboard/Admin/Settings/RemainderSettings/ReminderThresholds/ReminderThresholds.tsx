import React, { useState } from 'react';
import {
  Card,
  Typography,
  Box,
  Select,
  MenuItem,
  Switch,
  TextField,
  FormControl,
  SelectChangeEvent,
} from '@mui/material';
import './ReminderThresholds.scss';

const ReminderThresholds = () => {
  const [autoDismiss, setAutoDismiss] = useState(true);
  const [escalationThreshold, setEscalationThreshold] = useState('5');
  const [maxReminders, setMaxReminders] = useState(5);

  const handleThresholdChange = (event: SelectChangeEvent) => {
    setEscalationThreshold(event.target.value as string);
  };

  return (
    <Box className="reminder-thresholds-container">
      <Card className="thresholds-card">
        <Box className="thresholds-header">
          <Typography variant="h6">Reminder Thresholds & Rules</Typography>
        </Box>

        <Box className="thresholds-content">
          <Box className="thresholds-row">
            <Typography>Auto-dismiss Enabled</Typography>
            <Switch
              checked={autoDismiss}
              onChange={(e) => setAutoDismiss(e.target.checked)}
              color="primary"
            />
          </Box>

          <Box className="thresholds-row">
            <Typography>Escalation Threshold</Typography>
            <FormControl size="small" variant="outlined">
              <Select
                value={escalationThreshold}
                onChange={handleThresholdChange}
                className="threshold-select"
              >
                <MenuItem value="5">5 Days</MenuItem>
                <MenuItem value="10">10 Days</MenuItem>
                <MenuItem value="15">15 Days</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Box className="thresholds-row">
            <Typography>Max Reminders per user</Typography>
            <TextField
              size="small"
              type="number"
              value={maxReminders}
              onChange={(e) => setMaxReminders(parseInt(e.target.value, 10))}
              className="threshold-input"
            />
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default ReminderThresholds;