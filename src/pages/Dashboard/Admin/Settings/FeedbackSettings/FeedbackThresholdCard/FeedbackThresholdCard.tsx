import React, { useState, useEffect, useMemo, useRef } from 'react';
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
import { apiPut } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import './FeedbackThresholdCard.scss';

interface ServiceType {
  id: number;
  name: string;
  isActive: boolean;
  positiveThreshold: number | null;
  neutralThreshold: boolean;
  negativeThreshold: number | null;
}

interface FeedbackThresholdCardProps {
  branchId: number;
  showAlert: (message: string, severity: "error" | "warning" | "info" | "success") => void;
  serviceTypes: ServiceType[];
  onThresholdUpdate: () => void;
}

const FeedbackThresholdCard: React.FC<FeedbackThresholdCardProps> = ({ branchId, showAlert, serviceTypes, onThresholdUpdate }) => {
  const [selectedServiceId, setSelectedServiceId] = useState<number | ''>('');
  const [isSaving, setIsSaving] = useState(false);
  const [negativeThreshold, setNegativeThreshold] = useState(50);
  const [positiveThreshold, setPositiveThreshold] = useState(80);
  const [neutralEnabled, setNeutralEnabled] = useState(true);

  const isInitialMount = useRef(true);

  const activeServiceTypes = useMemo(() => serviceTypes.filter(s => s.isActive), [serviceTypes]);

  const selectedService = useMemo(() => {
    return serviceTypes.find(s => s.id === selectedServiceId);
  }, [selectedServiceId, serviceTypes]);

  useEffect(() => {
    if (activeServiceTypes.length > 0) {
      const currentSelection = activeServiceTypes.find(s => s.id === selectedServiceId);
      if (!currentSelection) {
        setSelectedServiceId(activeServiceTypes[0].id);
      }
    } else {
      setSelectedServiceId('');
    }
  }, [activeServiceTypes, selectedServiceId]);

  useEffect(() => {
    if (selectedService) {
      setNegativeThreshold(selectedService.negativeThreshold ?? 50);
      setPositiveThreshold(selectedService.positiveThreshold ?? 80);
      setNeutralEnabled(selectedService.neutralThreshold);
    }
  }, [selectedService]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (!selectedService || typeof selectedServiceId !== 'number') return;

    const handler = setTimeout(() => {
      setIsSaving(true);
      const payload = {
        branchId,
        threshold_data: {
          positiveThreshold,
          neutralThreshold: neutralEnabled,
          negativeThreshold,
        }
      };

      apiPut(API.update_feedback_threshold_api(selectedServiceId), payload)
        .then(response => {
          if (response.status.code === 1000) {
            showAlert(`Thresholds for '${selectedService.name}' saved.`, 'success');
            onThresholdUpdate();
          } else {
            showAlert(response.status.message || 'Failed to auto-save thresholds.', 'error');
          }
        })
        .catch(error => showAlert(error.message || 'An error occurred during auto-save.', 'error'))
        .finally(() => setIsSaving(false));
    }, 1500);

    return () => clearTimeout(handler);
  }, [negativeThreshold, positiveThreshold, neutralEnabled]);

  const handleSelectChange = (event: SelectChangeEvent<number>) => {
    setSelectedServiceId(event.target.value as number);
  };

  return (
    <Paper elevation={10} className="outer-card" sx={{ borderRadius: '0.5rem' }}>
      <Box className="feedback-threshold-card">
        <Box className="card-header">
          <Typography>Feedback Score Thresholds</Typography>
          <FormControl size="small" className="dropdown-wrapper">
            <Select
              value={selectedServiceId}
              onChange={handleSelectChange}
              variant="outlined"
              disabled={activeServiceTypes.length === 0}
            >
              {activeServiceTypes.map(service => (
                <MenuItem key={service.id} value={service.id}>{service.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <Box className="content-scroll">
          {isSaving && <CircularProgress size={20} sx={{ position: 'absolute', top: '10px', right: '10px' }} />}
          <>
            <Box className="section-row">
              <Typography className="label">Negative Score Threshold</Typography>
              <Box className="slider-section">
                <Slider
                  value={negativeThreshold}
                  onChange={(_, value) => setNegativeThreshold(value as number)}
                  valueLabelDisplay="on"
                  valueLabelFormat={(value) => `${value}%`}
                  disabled={!selectedService}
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
                  disabled={!selectedService}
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
                disabled={!selectedService}
              />
            </Box>
          </>
        </Box>
      </Box>
    </Paper>
  );
};
export default FeedbackThresholdCard;