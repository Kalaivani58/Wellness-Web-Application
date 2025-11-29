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
  const [bufferDays, setBufferDays] = useState('2');

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (/^\d*$/.test(value)) {
      let finalValue = value;
      const num = parseInt(value, 10);
      if (value === '' || num < 2) {
        finalValue = '2';
      }
      setBufferDays(finalValue);
      localStorage.setItem('mdBufferDays', finalValue);
      window.dispatchEvent(new CustomEvent('bufferDaysChanged', { detail: finalValue }));
    }
  };


  useEffect(() => {
    const savedBufferDays = localStorage.getItem('mdBufferDays');
    if (savedBufferDays) {
      const num = parseInt(savedBufferDays, 10);
      if (num < 2 || isNaN(num)) {
        setBufferDays('2');
      } else {
        setBufferDays(savedBufferDays);
      }
    } else {
      localStorage.setItem('mdBufferDays', '2');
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
              inputProps={{ min: 2 }}
            />
          </Box>
        </CardContent>
      </Card>
    </Card>
  );
};

export default BufferPolicySettings;