import React, { useState } from 'react';
import { Card, CardContent, Typography, Box, Switch, Select, MenuItem, FormControl } from '@mui/material';
import './PointsExpiryManagement.scss';

const PointsExpiryManagement = () => {
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [notifyDays, setNotifyDays] = useState(5);

  const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNotifyEnabled(event.target.checked);
  };

  const handleDaysChange = (event: any) => {
    setNotifyDays(event.target.value as number);
  };

  return (
    <Card className="points-expiry-wrapper">
      <CardContent>
        <Box className="wrapper-header">
          <Typography variant="h6" component="div">
            Points Expiry Management
          </Typography>
        </Box>

        <Card className="inner-card">
          <Box className="card-header">
            <Typography className="header-title">
              Configuration
            </Typography>
          </Box>
          <Box className="card-body">
            <Box className="config-row">
              <Typography>Notify before expiry</Typography>
              <Switch
                focusVisibleClassName=".Mui-focusVisible"
                disableRipple
                classes={{
                    root: 'custom-switch-root',
                    switchBase: 'custom-switch-base',
                    thumb: 'custom-switch-thumb',
                    track: 'custom-switch-track',
                    checked: 'Mui-checked',
                }}
                checked={notifyEnabled}
                onChange={handleToggle}
              />
            </Box>
            <Box className="config-row">
              <Typography>Notify Days</Typography>
              <Box className="select-wrapper">
                <Typography className="select-prefix">Before</Typography>
                <FormControl variant="outlined" size="small">
                  <Select
                    value={notifyDays}
                    onChange={handleDaysChange}
                    className="days-select"
                  >
                    <MenuItem value={3}>3 Days</MenuItem>
                    <MenuItem value={5}>5 Days</MenuItem>
                    <MenuItem value={7}>7 Days</MenuItem>
                    <MenuItem value={10}>10 Days</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>
          </Box>
        </Card>
      </CardContent>
    </Card>
  );
};

export default PointsExpiryManagement;