import React, { useState } from 'react';
import {
  Box,
  Card,
  Typography,
  Switch,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import './GeneralSettings.scss';

const GeneralSettings: React.FC = () => {
  const [discrepancyHandling, setDiscrepancyHandling] = useState(true);
  const [responsibleRole, setResponsibleRole] = useState('Admin');

  const handleRoleChange = (event: SelectChangeEvent) => {
    setResponsibleRole(event.target.value as string);
  };

  return (
    <Card className="general-settings-card">
      <Typography variant="h6" className="main-title">
        General Settings
      </Typography>

      <Box className="settings-content-wrapper">
        <Box className="settings-inner-card">
          <Box className="card-header">
            <Typography variant="subtitle1" className="card-header-title">
              Discrepancy Handling
            </Typography>
         
          </Box>
          <Box className="card-body right-card-body">
            <Typography variant="body1">
              Assign Default Responsible Role
            </Typography>
            <Select
              value={responsibleRole}
              onChange={handleRoleChange}
              size="small"
              className="role-select"
            >
              <MenuItem value="Admin">Admin</MenuItem>
              <MenuItem value="Manager">Manager</MenuItem>
              <MenuItem value="Staff">Md</MenuItem>
            </Select>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default GeneralSettings;