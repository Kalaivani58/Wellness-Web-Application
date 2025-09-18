import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
} from '@mui/material';
import './BufferPolicySettings.scss';

const BufferPolicySettings = () => {
  const [bufferDays, setBufferDays] = useState('1');

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (/^\d*$/.test(value)) {
      setBufferDays(value);
      localStorage.setItem('mdBufferDays', value);
      window.dispatchEvent(new CustomEvent('bufferDaysChanged', { detail: value }));
    }
  };


  useEffect(() => {
    const savedBufferDays = localStorage.getItem('mdBufferDays');
    if (savedBufferDays) {
      setBufferDays(savedBufferDays);
    } else {
      localStorage.setItem('mdBufferDays', '5');
    }
  }, []);

  return (
    <Card className="outer-container-card">
      <Card className="buffer-policy-card" elevation={0}>
        <Box className="card-header">
          <Typography variant="h6" component="div">
            Buffer Policy Settings
          </Typography>
        </Box>
        <CardContent className="card-content-area">
          <Box className="content-row">
            <Typography variant="body1">Buffer Days</Typography>
            <TextField
              className="buffer-input"
              variant="outlined"
              value={bufferDays}
              onChange={handleInputChange}
              type="number"
            />
          </Box>
        </CardContent>
      </Card>
    </Card>
  );
};

export default BufferPolicySettings;