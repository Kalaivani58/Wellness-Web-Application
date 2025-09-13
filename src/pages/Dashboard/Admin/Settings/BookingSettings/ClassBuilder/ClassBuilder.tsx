import React, { useState } from 'react';
import {
  Card,
  Box,
  Typography,
  TextField,
  MenuItem,
  Select,
  Button,
  InputAdornment,
  FormControl,
  SelectChangeEvent,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import './ClassBuilder.scss';

const ClassBuilder: React.FC = () => {
  const [mode, setMode] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [fileName, setFileName] = useState('Image/Video');
  const [fileError, setFileError] = useState('');

  const handleModeChange = (event: SelectChangeEvent) => {
    setMode(event.target.value as string);
  };

  const handleEligibilityChange = (event: SelectChangeEvent) => {
    setEligibility(event.target.value as string);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        setFileName(file.name);
        setFileError('');
      } else {
        setFileName('Image/Video');
        setFileError('Error: Only image and video files are supported.');
      }
    }
  };

  return (
    <Card className="class-builder-card">
      <Typography variant="h5" component="h2" className="builder-title">
        Class Builder
      </Typography>

      <Box className="inputs-grid">
        <TextField label="Class Name" variant="outlined" />
        <TextField label="Duration" variant="outlined" />
        <TextField label="Max Capacity" variant="outlined" />
        <TextField label="Description" variant="outlined" className="description-field" />
        

        <FormControl variant="filled" className="mode-select-form-control">
          <Select
            value={mode}
            onChange={handleModeChange}
            displayEmpty
            className="mode-select"
          >
            <MenuItem value="" disabled>
              Select Mode
            </MenuItem>
            <MenuItem value="Online">Online</MenuItem>
            <MenuItem value="Offline">Offline</MenuItem>
          </Select>
        </FormControl>

        <Box>
            <TextField
              fullWidth
              variant="outlined"
              value={fileName === 'Image/Video' ? '' : fileName}
              placeholder="Image/Video"
              InputProps={{
                readOnly: true,
                endAdornment: (
                  <InputAdornment position="end">
                    <Button variant="contained" component="label" className="file-choose-btn">
                      Choose
                      <input type="file" hidden accept="image/*,video/*" onChange={handleFileChange} />
                    </Button>
                  </InputAdornment>
                ),
              }}
            />
          {fileError && <Typography className="file-error">{fileError}</Typography>}
        </Box>
      </Box>

      <Box className="info-cards-container">
        <Card className="info-card">
          <Box className="info-card-header">
            <Typography>Pricing</Typography>
          </Box>
          <Box className="info-card-content">
            <TextField
              label="Price per session"
              variant="outlined"
              fullWidth
              InputProps={{
                endAdornment: <InputAdornment position="end">₹500</InputAdornment>,
              }}
            />
          </Box>
        </Card>

        <Card className="info-card">
          <Box className="info-card-header">
            <Typography>Eligibility</Typography>
          </Box>
          <Box className="info-card-content">
            <FormControl fullWidth variant="outlined">
              <Select
                value={eligibility}
                onChange={handleEligibilityChange}
                displayEmpty
              >
                <MenuItem value="" disabled>Select</MenuItem>
                <MenuItem value="All Members">All Members</MenuItem>
                <MenuItem value="Premium Members Only">Premium Members Only</MenuItem>
                <MenuItem value="Custom">Custom</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Card>
      </Box>

      <Box className="footer-actions">
        <Button variant="contained" className="submit-button" endIcon={<SendIcon />}>
          Send
        </Button>
      </Box>
    </Card>
  );
};

export default ClassBuilder;