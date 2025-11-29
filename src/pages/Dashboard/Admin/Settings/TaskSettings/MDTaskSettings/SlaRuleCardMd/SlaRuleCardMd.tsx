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
import './SlaRuleCardMd.scss';

const SlaRuleCardMd: React.FC = () => {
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
    <Card className="sla-card-container-md">
      <Box className="sla-inner-card-md">
        <Box className="sla-header-md">
          <Typography className="header-title-md">SLA & Escalation Rules</Typography>
          <FormControl variant="outlined" size="small">
            <Select
              value={service}
              onChange={handleServiceChange}
              className="header-select-md"
            >
              <MenuItem value="Feedback">Feedback</MenuItem>
              <MenuItem value="Inventory">Inventory</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box className="sla-body-md">
          <Box className="sla-row-md">
            <Typography className="row-label-md">Resolution SLA (hrs)</Typography>
            <TextField
              variant="outlined"
              size="small"
              className="sla-input-md"
              value="10"
              InputProps={{
                endAdornment: <InputAdornment position="end">hrs</InputAdornment>,
              }}
            />
          </Box>

          <Box className="sla-row-md">
            <Typography className="row-label-md">Escalate After (hrs)</Typography>
            <Box className="row-controls-md">
              <FormControl variant="outlined" size="small">
                <Select
                  value={escalationAssignee}
                  onChange={handleAssigneeChange}
                  className="body-select-md"
                >
                  <MenuItem value="Operation Head">Operation Head</MenuItem>
                  <MenuItem value="Service Head">Service Head</MenuItem>
                  <MenuItem value="Admin">Admin</MenuItem>
                </Select>
              </FormControl>
              <TextField
                variant="outlined"
                size="small"
                className="sla-input-md"
                value="15"
                InputProps={{
                  endAdornment: <InputAdornment position="end">hrs</InputAdornment>,
                }}
              />
            </Box>
          </Box>

          <Box className="sla-row-md">
            <Typography className="row-label-md">Auto-Reopen on No Reply</Typography>
            <Switch
              checked={autoReopen}
              onChange={handleToggleChange}
            />
          </Box>
        </Box>
      </Box>

  
      <Box className="sla-footer-md">
        <Button variant="contained" size="small" className="save-btn-md">
          Save
        </Button>
      </Box>
    </Card>
  );
};

export default SlaRuleCardMd;