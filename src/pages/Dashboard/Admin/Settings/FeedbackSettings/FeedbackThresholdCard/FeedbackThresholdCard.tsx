import React, { useState, useEffect, useMemo } from "react";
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
} from "@mui/material";
import { apiPut } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import "./FeedbackThresholdCard.scss";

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
  showAlert: (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => void;
  serviceTypes: ServiceType[];
  onThresholdUpdate: () => void;
}

interface ThresholdState {
  negative: number;
  positive: number;
  neutralEnabled: boolean;
}
const ThresholdSlider: React.FC<{
  label: string;
  value: number;
  onChange: (value: number) => void;
  disabled: boolean;
  formatBoxText: (value: number) => string;
}> = ({ label, value, onChange, disabled, formatBoxText }) => (
  <Box className="section-row">
    <Typography className="label">{label}</Typography>
    <Box className="slider-section">
      <Slider
        value={value}
        onChange={(_, v) => onChange(v as number)}
        valueLabelDisplay="on"
        valueLabelFormat={(v) => `${v}%`}
        disabled={disabled}
      />
      <Box className="threshold-box">
        <strong>{formatBoxText(value)}</strong>
      </Box>
    </Box>
  </Box>
);

const FeedbackThresholdCard: React.FC<FeedbackThresholdCardProps> = ({
  branchId,
  showAlert,
  serviceTypes,
  onThresholdUpdate,
}) => {
  const [selectedServiceId, setSelectedServiceId] = useState<number | "">("");
  const [isSaving, setIsSaving] = useState(false);

  const [thresholds, setThresholds] = useState<ThresholdState>({
    negative: 50,
    positive: 80,
    neutralEnabled: true,
  });

  const activeServiceTypes = useMemo(
    () => serviceTypes.filter((s) => s.isActive),
    [serviceTypes]
  );
  const selectedService = useMemo(
    () => serviceTypes.find((s) => s.id === selectedServiceId),
    [selectedServiceId, serviceTypes]
  );

  useEffect(() => {
    if (
      activeServiceTypes.length > 0 &&
      !activeServiceTypes.some((s) => s.id === selectedServiceId)
    ) {
      setSelectedServiceId(activeServiceTypes[0].id);
    } else if (activeServiceTypes.length === 0) {
      setSelectedServiceId("");
    }
  }, [activeServiceTypes, selectedServiceId]);

  useEffect(() => {
    if (selectedService) {
      setThresholds({
        negative: selectedService.negativeThreshold ?? 50,
        positive: selectedService.positiveThreshold ?? 80,
        neutralEnabled: selectedService.neutralThreshold,
      });
    }
  }, [selectedService]);

  useEffect(() => {
    if (!selectedService) return;

    if (
      thresholds.negative === (selectedService.negativeThreshold ?? 50) &&
      thresholds.positive === (selectedService.positiveThreshold ?? 80) &&
      thresholds.neutralEnabled === selectedService.neutralThreshold
    ) {
      return;
    }

    const handler = setTimeout(() => {
      setIsSaving(true);
      const payload = {
        branchId,
        threshold_data: {
          positiveThreshold: thresholds.positive,
          neutralThreshold: thresholds.neutralEnabled,
          negativeThreshold: thresholds.negative,
        },
      };

      apiPut(
        API.update_feedback_threshold_api(selectedServiceId as number),
        payload
      )
        .then((response) => {
          if (response.status.code === 1000) {
            showAlert(
              `Thresholds for '${selectedService.name}' saved.`,
              "success"
            );
            onThresholdUpdate();
          } else {
            showAlert(
              response.status.message || "Failed to auto-save thresholds.",
              "error"
            );
          }
        })
        .catch((error) =>
          showAlert(
            error.message || "An error occurred during auto-save.",
            "error"
          )
        )
        .finally(() => setIsSaving(false));
    }, 1500);

    return () => clearTimeout(handler);
  }, [thresholds, selectedService]);

  return (
    <Paper elevation={10} className="outer-card">
      <Box className="feedback-threshold-card">
        <Box className="card-header">
          <Typography>Feedback Score Thresholds</Typography>
          <FormControl size="small" className="dropdown-wrapper">
            <Select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value as number)}
              variant="outlined"
              disabled={activeServiceTypes.length === 0}
            >
              {activeServiceTypes.map((service) => (
                <MenuItem key={service.id} value={service.id}>
                  {service.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <Box className="content-scroll">
          {isSaving && (
            <CircularProgress size={20} className="saving-indicator" />
          )}
          <>
            <ThresholdSlider
              label="Negative Score Threshold"
              value={thresholds.negative}
              onChange={(v) => setThresholds((t) => ({ ...t, negative: v }))}
              disabled={!selectedService}
              formatBoxText={(v) => `<${v}%`}
            />
            <ThresholdSlider
              label="Positive Score Cutoff (%)"
              value={thresholds.positive}
              onChange={(v) => setThresholds((t) => ({ ...t, positive: v }))}
              disabled={!selectedService}
              formatBoxText={(v) => `>=${v}%`}
            />
            <Box className="toggle-row">
              <Typography className="label-text">
                Neutral Sentiment Enabled
              </Typography>
              <Switch
                checked={thresholds.neutralEnabled}
                onChange={(_, checked) =>
                  setThresholds((t) => ({ ...t, neutralEnabled: checked }))
                }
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
