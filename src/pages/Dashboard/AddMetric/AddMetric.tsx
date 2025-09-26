import React, { useState, useEffect } from "react";
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  MenuItem,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useMetricContext } from "../../../context/MetricContext";
import "./AddMetric.scss";
import SpinningLoader from "../../../components/SpinningLoader/SpinningLoader";
import CustomAlert from "../../../components/Alert/CustomAlert";
import { apiPost, apiGet, apiPut } from "../../../services/ApiServices";
import * as API from "../../../constants/api";
import { useUserContext } from "../../../context/UserContext";

interface AddMetricPopupProps {
  open: boolean;
  onClose: () => void;
  onCreate: () => void;
  metricId?: number;
}

const AddMetricPopup: React.FC<AddMetricPopupProps> = ({
  open,
  onClose,
  onCreate,
  metricId,
}) => {
  const { userId } = useUserContext();
  const [measureId, setMeasureId] = useState(1);
  const { measureOptions } = useMetricContext();
  const [metricName, setMetricName] = useState("");
  const [numerator, setNumerator] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [denominator, setDenominator] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [minValue, setMinValue] = useState("");
  const [maxValue, setMaxValue] = useState("");
  const [unit, setUnit] = useState<{
    id: number;
    unitName: string;
  } | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [metricLoading, setMetricLoading] = useState(false);
  const [excellentFrom, setExcellentFrom] = useState("");
  const [excellentTo, setExcellentTo] = useState(
    measureId === 1 ? "100" : maxValue
  );
  const [goodFrom, setGoodFrom] = useState("");
  const [goodTo, setGoodTo] = useState("");
  const [improveFrom, setImproveFrom] = useState(
    measureId === 1 ? "0" : minValue
  );
  const [improveTo, setImproveTo] = useState("");

  const [dropDownFeatures, setDropDownFeatures] = useState<
    { id: number; name: string }[]
  >([]);

  const [dropDownUnits, setDropDownUnits] = useState<
    { id: number; unitName: string }[]
  >([]);

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  useEffect(() => {
    fetchMetricFeatures();
    fetchMetricUnits();
    if (metricId) {
      fetchMetricInfo(metricId);
    }
  }, []);

  const fetchMetricFeatures = () => {
    apiGet(API.GET_METRIC_FEATURES_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const metricFields = response?.data.metricFields || [];
          const sortedMetricFields = metricFields.sort((a: { name: string; }, b: { name: any; }) =>
            a.name.localeCompare(b.name)
          );
          setDropDownFeatures(sortedMetricFields);
        } else {
          setDropDownFeatures([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setDropDownFeatures([]);
        showAlert(
          "Error occurred in fetching metric fields. Please try again later.",
          "error"
        );
      });
  };

  const fetchMetricUnits = () => {
    apiGet(API.GET_UNITS_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const metricUnits = response?.data.metricUnits || [];
          const sortedMetricUnits = [...metricUnits].sort((a, b) =>
            a.unitName.localeCompare(b.unitName)
          );
          setDropDownUnits(sortedMetricUnits);
        } else {
          setDropDownUnits([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setDropDownUnits([]);
        showAlert(
          "Error occurred while fetching metric units. Please try again later.",
          "error"
        );
      });
  };

  const fetchMetricInfo = (metricId: number) => {
    setMetricLoading(true);

    apiGet(`${API.GET_METRIC_INFO_API}/${metricId}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const metricData = response?.data.metric || {};
          setMetricName(metricData.name);
          setMeasureId(metricData.measure);
          if (metricData.measure === 1) {
            setNumerator(
              metricData.numerator ? JSON.parse(metricData.numerator) : null
            );
            setDenominator(
              metricData.denominator ? JSON.parse(metricData.denominator) : null
            );
            setImproveFrom("0");
            setExcellentTo("100");
          } else if (metricData.measure === 2) {
            setMinValue(metricData.min_value.toString());
            setMaxValue(metricData.max_value.toString());
            setUnit(metricData.unit ? JSON.parse(metricData.unit) : null);
            setImproveFrom(metricData.min_value.toString());
            setExcellentTo(metricData.max_value.toString());
          }
          setGoodTo(metricData.good_threshold.toString());
          setExcellentFrom((metricData.good_threshold + 1).toString());
          setImproveTo(metricData.improve_threshold.toString());
          setGoodFrom((metricData.improve_threshold + 1).toString());
        } else {
          showAlert(message || "Failed to fetch metric.", "error");
        }
      })
      .catch((error) => {
        showAlert(
          error.message || "Error fetching metric. Please try again.",
          "error"
        );
      })
      .finally(() => setMetricLoading(false));
  };

  const handleUnitChange = (
    _event: React.MouseEvent<HTMLElement>,
    newUnit: 1 | 2 | null
  ) => {
    if (newUnit !== null) {
      setMeasureId(newUnit);
      setNumerator(null);
      setDenominator(null);
      setMinValue("");
      setMaxValue("");
      setExcellentFrom("");
      setExcellentTo("");
      setGoodFrom("");
      setGoodTo("");
      setImproveFrom("");
      setImproveTo("");
      setUnit(null);

      if (newUnit === 1) {
        setExcellentTo("100");
        setImproveFrom("0");
      } else {
        setExcellentTo(maxValue);
        setImproveFrom(minValue);
      }

      setErrors({});
    }
  };

  const handleMinValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^[0-9]*$/.test(value)) {
      setMinValue(value);
      setImproveFrom(value);
      setErrors((prev) => ({ ...prev, minValue: "" }));
    }
  };

  const handleMaxValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^[0-9]*$/.test(value)) {
      setMaxValue(value);
      setExcellentTo(value);
      setErrors((prev) => ({ ...prev, maxValue: "" }));
    }
  };

  const handleImproveToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^[0-9]*$/.test(value)) {
      setImproveTo(value);
      setGoodFrom((parseInt(value) + 1).toString());
      setErrors((prev) => ({ ...prev, improveTo: "" }));
    }
  };

  const handleGoodToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^[0-9]*$/.test(value)) {
      setGoodTo(value);
      setExcellentFrom((parseInt(value) + 1).toString());
      setErrors((prev) => ({ ...prev, goodTo: "" }));
    }
  };

  const validateForm = () => {
    let newErrors: { [key: string]: string } = {};

    if (!metricName.trim()) newErrors.metricName = "Metric Name is required";
    if (measureId === 1 && numerator === null)
      newErrors.numerator = "Numerator is required";
    if (measureId === 1 && denominator === null)
      newErrors.denominator = "Denominator is required";
    if (measureId === 2 && !minValue.trim())
      newErrors.minValue = "Min Value is required";
    if (measureId === 2 && !maxValue.trim())
      newErrors.maxValue = "Max Value is required";
    if (measureId === 2 && unit === null)
      newErrors.unit = "Unit Value is required";
    if (!improveTo.trim()) newErrors.improveTo = "Value is required";
    if (!goodTo.trim()) newErrors.goodTo = "Value is required";

    if (measureId === 2 && minValue.trim() && maxValue.trim()) {
      const min = parseFloat(minValue);
      const max = parseFloat(maxValue);

      if (min > max) {
        newErrors.maxValue = "Max Value should be greater than Min Value";
      } else if (max - min < 5) {
        newErrors.maxValue =
          "Max Value should be at least 5 greater than min value";
      }
    }

    if (
      improveTo.trim() &&
      excellentTo.trim() &&
      parseFloat(improveTo) > parseFloat(excellentTo) - 4
    ) {
      newErrors.improveTo = "This should be at least 4 less than Excellent To";
    }

    if (
      goodTo.trim() &&
      excellentTo.trim() &&
      parseFloat(goodTo) > parseFloat(excellentTo) - 2
    ) {
      newErrors.goodTo = "This should be at least 2 less than Excellent To";
    }

    if (
      goodTo.trim() &&
      improveFrom.trim() &&
      parseFloat(goodTo) < parseFloat(improveFrom) + 3
    ) {
      newErrors.goodTo = "This should be at least 3 greater than Improve From";
    }

    if (
      goodTo.trim() &&
      goodFrom.trim() &&
      parseFloat(goodTo) < parseFloat(goodFrom)
    ) {
      newErrors.goodTo = "This should be greater than the from value";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return false;
    return true;
  };

  const handleAddMetric = () => {
    if (!validateForm()) return;

    setIsCreating(true);

    let metricsData = {
      name: metricName,
      measure: measureId,
      numerator: numerator,
      denominator: denominator,
      min_value: Number(minValue),
      max_value: Number(maxValue),
      unit: unit,
      good_threshold: Number(goodTo),
      improve_threshold: Number(improveTo),
      created_by: userId,
    };

    apiPost(API.CREATE_METRIC_API, metricsData)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          onClose();
          onCreate();
          showAlert("Metric created successfully", "success");
        } else {
          showAlert(message, "error");
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while creating metric. Please try again later.",
          "error"
        );
      })
      .finally(() => {
        setIsCreating(false);
      });
  };

  const handleUpdateMetric = () => {
    if (!validateForm()) return;
    setIsUpdating(true);

    let metricData = {
      name: metricName,
      measure: measureId,
      numerator: numerator,
      denominator: denominator,
      min_value: Number(minValue),
      max_value: Number(maxValue),
      unit: unit,
      good_threshold: Number(goodTo),
      improve_threshold: Number(improveTo),
    };

    apiPut(`${API.UPDATE_METRIC_API}/${metricId}`, metricData)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          onClose();
          onCreate();
          showAlert("Metric updated successfully", "success");
        } else {
          showAlert(
            message || "Unexpected error occurred while updating metric",
            "error"
          );
        }
      })
      .catch((error) => {
        showAlert(
          error.message || "Failed to update metric. Please try again.",
          "error"
        );
      })
      .finally(() => setIsUpdating(false));
  };

  return (
    <Box>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Dialog open={open} onClose={onClose} className="add-metric-popup">
        <DialogTitle className="popup-title">
          Add New Metric
          <IconButton className="close-button" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent className="popup-content">
          <TextField
            label="Metric Name"
            variant="outlined"
            fullWidth
            required
            value={metricName}
            onChange={(e) => {
              setMetricName(e.target.value);
              setErrors((prev) => ({ ...prev, metricName: "" }));
            }}
            error={!!errors.metricName}
            helperText={errors.metricName}
            className="input-field"
          />

          <Box className="unit-toggle">
            <span className="label">Unit of Measure</span>
            <ToggleButtonGroup
              value={measureId}
              exclusive
              onChange={handleUnitChange}
              className="toggle-group"
            >
              {measureOptions.map((option) => (
                <ToggleButton
                  key={option.id}
                  value={option.id}
                  className={measureId === option.id ? "active" : ""}
                >
                  {option.name}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          {measureId === 1 && (
            <Box className="input-row">
              <TextField
                select
                label="Numerator"
                fullWidth
                required
                value={numerator?.id || ""}
                onChange={(e) => {
                  const selectedFeature = dropDownFeatures.find(
                    (feature) => feature.id === Number(e.target.value)
                  );
                  setNumerator(selectedFeature || null);
                  setErrors((prev) => ({ ...prev, numerator: "" }));
                }}
                error={!!errors.numerator}
                helperText={errors.numerator}
                className="input-field"
              >
                {dropDownFeatures.map((feature) => (
                  <MenuItem key={feature.id} value={feature.id}>
                    {feature.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Denominator"
                fullWidth
                required
                value={denominator?.id || ""}
                onChange={(e) => {
                  const selectedFeature = dropDownFeatures.find(
                    (feature) => feature.id === Number(e.target.value)
                  );
                  setDenominator(selectedFeature || null);
                  setErrors((prev) => ({ ...prev, denominator: "" }));
                }}
                error={!!errors.denominator}
                helperText={errors.denominator}
                className="input-field"
              >
                {dropDownFeatures.map((feature) => (
                  <MenuItem key={feature.id} value={feature.id}>
                    {feature.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          )}

          {measureId === 2 && (
            <Box className="input-row">
              <TextField
                label="Min Value"
                variant="outlined"
                fullWidth
                required
                value={minValue}
                onChange={handleMinValueChange}
                error={!!errors.minValue}
                helperText={errors.minValue}
                className="input-field"
              />

              <TextField
                label="Max Value"
                variant="outlined"
                fullWidth
                required
                value={maxValue}
                onChange={handleMaxValueChange}
                error={!!errors.maxValue}
                helperText={errors.maxValue}
                className="input-field"
              />

              <TextField
                select
                label="Unit"
                variant="outlined"
                fullWidth
                required
                value={unit?.id || ""}
                onChange={(e) => {
                  const selectedUnit = dropDownUnits.find(
                    (item) => item.id === Number(e.target.value)
                  );
                  setUnit(selectedUnit || null);
                  setErrors((prev) => ({ ...prev, unit: "" }));
                }}
                error={!!errors.unit}
                helperText={errors.unit}
                className="input-field"
              >
                {dropDownUnits.map((unit) => (
                  <MenuItem key={unit.id} value={unit.id}>
                    {unit.unitName}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          )}

          <Box className="threshold-section">
            <Typography className="threshold-title">
              Performance Thresholds
            </Typography>
            <Box className="threshold-row">
              <span className="label">Improve</span>
              <TextField
                label="From"
                fullWidth
                disabled
                value={improveFrom}
                size="small"
              />
              <TextField
                label="To"
                fullWidth
                required
                value={improveTo}
                onChange={handleImproveToChange}
                size="small"
                error={!!errors.improveTo}
                helperText={errors.improveTo}
              />
            </Box>
            <Box className="threshold-row">
              <span className="label">Good</span>
              <TextField
                label="From"
                fullWidth
                disabled
                value={goodFrom}
                size="small"
              />
              <TextField
                label="To"
                fullWidth
                required
                value={goodTo}
                onChange={handleGoodToChange}
                size="small"
                error={!!errors.goodTo}
                helperText={errors.goodTo}
              />
            </Box>
            <Box className="threshold-row">
              <span className="label">Excellent</span>
              <TextField
                label="From"
                fullWidth
                disabled
                value={excellentFrom}
                size="small"
              />
              <TextField
                label="To"
                fullWidth
                disabled
                value={excellentTo}
                size="small"
              />
            </Box>
          </Box>
          <Box className="button-group">
            <Button
              variant="outlined"
              onClick={onClose}
              className="cancel-button"
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={metricId ? handleUpdateMetric : handleAddMetric}
              className="add-button"
            >
              {metricId ? "Update" : "Add"}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {(isCreating || isUpdating || metricLoading) && (
        <Box className="spinning-loader">
          <SpinningLoader />
        </Box>
      )}
    </Box>
  );
};

export default AddMetricPopup;
