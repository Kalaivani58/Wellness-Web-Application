import React, { useState } from 'react';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  TextField,
  Switch,
  Card,
  FormControl,
  InputAdornment,
  Button
} from '@mui/material';
import { SelectChangeEvent } from '@mui/material/Select';
import './SlaRulesCard.scss';

const SlaRulesCard: React.FC = () => {
  const [service, setService] = useState('Feedback');
  const [escalationAssignee, setEscalationAssignee] = useState('Operation Head');
  const [autoReopen, setAutoReopen] = useState(true);

  const handleServiceChange = (event: SelectChangeEvent) => {
    setService(event.target.value as string);
  };

  const handleAssigneeChange = (event: SelectChangeEvent) => {
    setEscalationAssignee(event.target.value as string);
  };

  const handleToggleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAutoReopen(event.target.checked);
  };

  return (
    <Card className="sla-card-container">
      <Box className="sla-inner-card">
        <Box className="sla-header">
          <Typography className="header-title">SLA & Escalation Rules</Typography>
          <FormControl variant="outlined" size="small">
            <Select
              value={service}
              onChange={handleServiceChange}
              className="header-select"
            >
              <MenuItem value="Feedback">Feedback</MenuItem>
              <MenuItem value="Inventory">Inventory</MenuItem>

            </Select>
          </FormControl>
        </Box>

        <Box className="sla-body">
          <Box className="sla-row">
            <Typography className="row-label">Resolution SLA (hrs)</Typography>
            <TextField
              variant="outlined"
              size="small"
              className="sla-input"
              value="10"
              InputProps={{
                endAdornment: <InputAdornment position="end">hrs</InputAdornment>,
              }}
            />
          </Box>

          <Box className="sla-row">
            <Typography className="row-label">Escalate After (hrs)</Typography>
            <Box className="row-controls">
              <FormControl variant="outlined" size="small">
                <Select
                  value={escalationAssignee}
                  onChange={handleAssigneeChange}
                  className="body-select"
                >
                  <MenuItem value="Operation Head">Operation Head</MenuItem>
                  <MenuItem value="Service Head">Service Head</MenuItem>
                  <MenuItem value="Admin">Admin</MenuItem>
                </Select>
              </FormControl>
              <TextField
                variant="outlined"
                size="small"
                className="sla-input"
                value="15"
                InputProps={{
                  endAdornment: <InputAdornment position="end">hrs</InputAdornment>,
                }}
              />
            </Box>
          </Box>

          <Box className="sla-row">
            <Typography className="row-label">Auto-Reopen on No Reply</Typography>
            <Switch
              checked={autoReopen}
              onChange={handleToggleChange}
            />
          </Box>
        </Box>
      </Box>

      <Box className="sla-footer">
        <Button variant="contained" size="small" className="save-btn">
          Save
        </Button>
      </Box>
    </Card>
  );
};

export default SlaRulesCard;