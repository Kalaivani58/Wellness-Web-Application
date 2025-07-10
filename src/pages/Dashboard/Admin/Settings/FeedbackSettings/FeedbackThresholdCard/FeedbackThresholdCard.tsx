import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  Slider,
  Switch,
  Paper,
  FormControl,
  CircularProgress,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import { apiGet, apiPut } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import './FeedbackThresholdCard.scss';

interface FeedbackThresholdCardProps {
  branchId: number;
  showAlert: (message: string, severity: "error" | "warning" | "info" | "success") => void;
}

const serviceTypeMap: { [key: string]: number } = {
  "PT Session": 1, "Classes": 2, "Survey": 3, "Wallet": 4,
  "Campaign": 5, "Offers": 6, "Event": 7,
};

const FeedbackThresholdCard: React.FC<FeedbackThresholdCardProps> = ({ branchId, showAlert }) => {
  const [negativeThreshold, setNegativeThreshold] = useState(50);
  const [positiveThreshold, setPositiveThreshold] = useState(80);
  const [neutralEnabled, setNeutralEnabled] = useState(true);
  const [selectedOption, setSelectedOption] = useState('All');
  const [isLoading, setIsLoading] = useState(false);

  // Effect to FETCH thresholds when the service type changes
  useEffect(() => {
    const serviceTypeId = serviceTypeMap[selectedOption];
    if (!serviceTypeId) return;

    setIsLoading(true);
    apiGet(API.get_feedback_threshold_api(serviceTypeId, branchId))
      .then(response => {
        if (response.status.code === 1000 && response.data) {
          setNegativeThreshold(response.data.negativeThreshold);
          setPositiveThreshold(response.data.positiveThreshold);
          setNeutralEnabled(response.data.neutralThreshold);
        } else {
          setNegativeThreshold(50);
          setPositiveThreshold(80);
          setNeutralEnabled(true);
          showAlert(`No saved thresholds for ${selectedOption}. Using defaults.`, 'info');
        }
      })
      .catch(() => showAlert(`Error fetching thresholds for ${selectedOption}.`, 'error'))
      .finally(() => setIsLoading(false));
  }, [selectedOption, branchId]);

  // Effect to PUT (auto-save) thresholds when they are changed by the user
  useEffect(() => {
    if (isLoading) return;

    const handler = setTimeout(() => {
      const serviceTypeId = serviceTypeMap[selectedOption];
      if (!serviceTypeId) return;

      const payload = {
        branchId,
        threshold_data: {
          positiveThreshold,
          neutralThreshold: neutralEnabled,
          negativeThreshold,
        }
      };

      apiPut(API.update_feedback_threshold_api(serviceTypeId), payload)
        .then(response => {
          if (response.status.code !== 1000) {
            showAlert(response.status.message || 'Failed to auto-save thresholds.', 'error');
          }
        })
        .catch(error => showAlert(error.message || 'An error occurred during auto-save.', 'error'));
    }, 1500); // Debounce for 1.5 seconds to avoid too many API calls

    return () => clearTimeout(handler);
  }, [negativeThreshold, positiveThreshold, neutralEnabled, selectedOption]);

  const handleSelectChange = (event: SelectChangeEvent) => {
    setSelectedOption(event.target.value);
  };

  return (
    <Paper elevation={10} className="outer-card">
      <Box className="feedback-threshold-card">
        <Box className="card-header">
          <Typography>Feedback Score Thresholds</Typography>
          <FormControl size="small" className="dropdown-wrapper">
            <Select value={selectedOption} onChange={handleSelectChange} variant="outlined">
              {Object.keys(serviceTypeMap).map(name => (
                <MenuItem key={name} value={name}>{name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <Box className="content-scroll">
          {isLoading ? (
            <Box className="loading-overlay">
              <CircularProgress />
            </Box>
          ) : (
            <>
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
                  className="custom-switch"
                />
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Paper>
  );
};
export default FeedbackThresholdCard;