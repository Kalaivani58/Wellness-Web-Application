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
import './ConfigurationCardMD.scss';

const ConfigurationCardMD :React.FC = () => {
  const [cancellationTime, setCancellationTime] = useState('5'); 
  const handleChange = (event: SelectChangeEvent) => {
    setCancellationTime(event.target.value as string);
  };

  return (
    <Box className="MDouter-card-container">
      <Card className="MDconfig-settings-card">
        <Box className="MDcard-header">
          <Typography variant="h6" className="MDheader-title">
            Configuration & Thresholds
          </Typography>
        </Box>
        <CardContent className="MDconfig-card-content">
         
          <Box className="MDsetting-row">
            <Typography variant="body1" className="MDsetting-label">
              Cancel by
            </Typography>
            <Box className="MDstatic-value-box">
              MD
            </Box>
          </Box>

    
          <Box className="MDsetting-row">
            <Typography variant="body1" className="MDsetting-label">
              Cancellation Policy
            </Typography>
            <Box className="MDpolicy-controls">
              <Typography variant="body2" className="MDbefore-label">
                Before
              </Typography>
              <FormControl variant="outlined" className="MDtime-select">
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

export default ConfigurationCardMD;