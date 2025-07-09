import React, { useState } from 'react';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  Slider,
  Switch,
  Paper,
  FormControl,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import './FeedbackThresholdCard.scss';
const FeedbackThresholdCard: React.FC = () => {
  const [negativeThreshold, setNegativeThreshold] = useState(50);
  const [positiveThreshold, setPositiveThreshold] = useState(80);
  const [neutralEnabled, setNeutralEnabled] = useState(true);
  const [selectedOption, setSelectedOption] = useState('All');

  const handleSelectChange = (event: SelectChangeEvent) => {
    setSelectedOption(event.target.value);
  };
  return (
    <Paper
      elevation={10}
      className="outer-card"
      sx={{
        borderRadius: '0.5rem'
      }}
    >
      <Box className="feedback-threshold-card">
        <Box className="card-header">
          <Typography>Feedback Score Thresholds</Typography>
          <FormControl size="small" className="dropdown-wrapper">
            <Select
              value={selectedOption}
              onChange={handleSelectChange}
              variant="outlined"
              MenuProps={{
                PaperProps: {
                  sx: {
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    maxHeight: 300,
                  },
                },
              }}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="PT Session">PT Session</MenuItem>
              <MenuItem value="Classes">Classes</MenuItem>
              <MenuItem value="Survey">Survey</MenuItem>
              <MenuItem value="Wallet">Wallet</MenuItem>
              <MenuItem value="Campaign">Campaign</MenuItem>
              <MenuItem value="Offers">Offers</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Box className="content-scroll">
          <Box className="section-row">
            <Typography className="label">Negative Score Threshold</Typography>
            <Box className="slider-section">
              <Slider
                value={negativeThreshold}
                onChange={(_, value) => setNegativeThreshold(value as number)}
                valueLabelDisplay="on"
                valueLabelFormat={(value) => `${value}%`}
              />
              <Box className="threshold-box"><strong>{`<${negativeThreshold}%`}</strong></Box>
            </Box>
          </Box>
          <Box className="section-row">
            <Typography className="label">Positive Score Cutoff (%)</Typography>
            <Box className="slider-section">
              <Slider
                value={positiveThreshold}
                onChange={(_, value) => setPositiveThreshold(value as number)}
                valueLabelDisplay="on"
                valueLabelFormat={(value) => `${value}%`}
              />
              <Box className="threshold-box"><strong>{`>=${positiveThreshold}%`}</strong></Box>
            </Box>
          </Box>
          <Box className="toggle-row">
            <Typography className='label-text'>Neutral Sentiment Enabled</Typography>
            <Switch
              checked={neutralEnabled}
              onChange={() => setNeutralEnabled(!neutralEnabled)}
              sx={{
                "& .MuiSwitch-switchBase.Mui-checked": {
                  color: "#2ead84",
                },
                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                  backgroundColor: "#2ead84",
                },
              }}
            />
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};
export default FeedbackThresholdCard;