import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,

  Select,
  MenuItem,
  TextField,
  Paper,
} from '@mui/material';

import './ExtensionSection.scss';

const ExtensionSection: React.FC = () => {
  const [extensionDuration, setExtensionDuration] = useState(1);



  return (
    <Paper elevation={2} className="extension-card">
      <Box className="extension-section">
        <Box className="section-block">
          <Typography className="section-title">Plan Basics</Typography>

          <Box className="field-row">
            <Typography className="field-label">Plan Name</Typography>
            <TextField
              size="small"
              variant="outlined"
              value="6 Months"
              InputProps={{ readOnly: true }}
              className="compact-input"
            />
          </Box>

          <Box className="field-row">
            <Typography className="field-label">Extension Duration</Typography>
            <Select
              size="small"
              value={extensionDuration}
              onChange={(e) => setExtensionDuration(Number(e.target.value))}
              className="compact-input"
            >
              <MenuItem value={1}>1 months</MenuItem>
              <MenuItem value={2}>2 months</MenuItem>
              <MenuItem value={3}>3 months</MenuItem>
            </Select>
          </Box>
        </Box>

       

        <Box className="extension-next-btn">
          <Button className="next-button">Next →</Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default ExtensionSection;