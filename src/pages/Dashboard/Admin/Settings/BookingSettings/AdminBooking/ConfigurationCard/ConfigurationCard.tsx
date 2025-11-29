import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import './ConfigurationCard.scss';

const ConfigurationCard = () => {
  const [cancellationTime, setCancellationTime] = useState('5'); 
  const handleChange = (event: SelectChangeEvent) => {
    setCancellationTime(event.target.value as string);
  };

  return (
    <Box className="outer-card-container">
      <Card className="config-settings-card">
        <Box className="card-header">
          <Typography variant="h6" className="header-title">
            Configuration & Thresholds
          </Typography>
        </Box>
        <CardContent className="config-card-content">
         
          <Box className="setting-row">
            <Typography variant="body1" className="setting-label">
              Cancel by
            </Typography>
            <Box className="static-value-box">
              MD
            </Box>
          </Box>

    
          <Box className="setting-row">
            <Typography variant="body1" className="setting-label">
              Cancellation Policy
            </Typography>
            <Box className="policy-controls">
              <Typography variant="body2" className="before-label">
                Before
              </Typography>
              <FormControl variant="outlined" className="time-select">
                <Select value={cancellationTime} onChange={handleChange}>
                  <MenuItem value="1">1 Hour</MenuItem>
                  <MenuItem value="5">5 Hours</MenuItem>
                  <MenuItem value="12">12 Hours</MenuItem>
                  <MenuItem value="24">24 Hours</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

        </CardContent>
      </Card>
    </Box>
  );
};

export default ConfigurationCard;