import React, { useState, useEffect } from 'react';
import {
  Card,
  Box,
  Typography,
  Checkbox,
  FormControlLabel,
  Grid,
  Select,
  MenuItem,
  TextField,
  RadioGroup,
  Radio,
  Button,
  SelectChangeEvent,
  FormControl,
} from '@mui/material';
import './TriggerSettings.scss';
import { InventorySettingsData } from '../InventorySettings';
import { Check as CheckIcon } from '@mui/icons-material';

interface TriggerSettingsProps {
  settings: any;
  onSave: (data: Partial<InventorySettingsData>) => void;
}

const TriggerSettings: React.FC<TriggerSettingsProps> = ({
  settings,
  onSave,
}) => {
  const [triggerType, setTriggerType] = useState({
    manual: true,
    automatic: true,
  });
  const [frequency, setFrequency] = useState('1_month');
  const [vendorStatus, setVendorStatus] = useState('active');
  const [vendorName, setVendorName] = useState('All');
  const [description, setDescription] = useState(
    'Adjust the price based on Vendor Contract'
  );

  useEffect(() => {
    if (settings?.priceUpdateTrigger) {
      const {
        triggerType: savedTriggerType,
        frequency: savedFrequency,
        vendorStatus: savedVendorStatus,
        vendorName: savedVendorName,
        description: savedDescription,
      } = settings.priceUpdateTrigger;

      if (savedTriggerType) setTriggerType(savedTriggerType);
      if (savedFrequency) setFrequency(savedFrequency);
      if (savedVendorStatus) setVendorStatus(savedVendorStatus);
      if (savedVendorName) setVendorName(savedVendorName);
      if (savedDescription) setDescription(savedDescription);
    }
  }, [settings]);

  const handleTriggerTypeChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setTriggerType({
      ...triggerType,
      [event.target.name]: event.target.checked,
    });
  };

  const handleFrequencyChange = (event: SelectChangeEvent) => {
    setFrequency(event.target.value as string);
  };

  const handleVendorStatusChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setVendorStatus(event.target.value as string);
  };

  const handleVendorNameChange = (event: SelectChangeEvent) => {
    setVendorName(event.target.value as string);
  };

  const handleDescriptionChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setDescription(event.target.value);
  };

  const handleSave = () => {
    onSave({
      priceUpdateTrigger: {
        triggerType,
        frequency,
        vendorStatus,
        vendorName,
        description,
      },
    });
  };

  return (
    <Card className="trigger-settings-outer-card">
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Box className="trigger-settings-card-inner">
            <Box className="trigger-settings-card-header">
              <Typography variant="h6" className="header-title">
                Price Update Trigger
              </Typography>
            </Box>
            <Box className="trigger-settings-card-content">
              <Box className="form-row">
                <Typography variant="body1" className="form-label">
                  Trigger Type
                </Typography>
                <Box className="checkbox-group">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={triggerType.manual}
                        onChange={handleTriggerTypeChange}
                        name="manual"
                      />
                    }
                    label="Manual Trigger"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={triggerType.automatic}
                        onChange={handleTriggerTypeChange}
                        name="automatic"
                      />
                    }
                    label="Automatic Trigger"
                  />
                </Box>
              </Box>

              <Box className="form-row">
                <Typography variant="body1" className="form-label">
                  Frequency
                </Typography>
                <FormControl size="small" className="form-select-control">
                  <Select
                    value={frequency}
                    onChange={handleFrequencyChange}
                    displayEmpty
                    className="form-select"
                  >
                    <MenuItem value="1_month">1 month</MenuItem>
                    <MenuItem value="3_months">3 months</MenuItem>
                    <MenuItem value="6_months">6 months</MenuItem>
                    <MenuItem value="1_year">1 year</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box className="form-row">
                <Typography variant="body1" className="form-label">
                  Vendor Status
                </Typography>
                <RadioGroup
                  row
                  value={vendorStatus}
                  onChange={handleVendorStatusChange}
                  className="radio-group"
                >
                  <FormControlLabel
                    value="active"
                    control={<Radio />}
                    label="Active"
                  />
                  <FormControlLabel
                    value="inactive"
                    control={<Radio />}
                    label="Inactive"
                  />
                </RadioGroup>
              </Box>
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <Box className="trigger-settings-card-inner">
            <Box className="trigger-settings-card-header">
              <Typography variant="h6" className="header-title">
                Price Update Trigger
              </Typography>
            </Box>
            <Box className="trigger-settings-card-content">
              <Box className="form-row">
                <Typography variant="body1" className="form-label">
                  Vendor Name
                </Typography>
                <FormControl size="small" className="form-select-control">
                  <Select
                    value={vendorName}
                    onChange={handleVendorNameChange}
                    displayEmpty
                    className="form-select"
                  >
                    <MenuItem value="All">All</MenuItem>
                    <MenuItem value="Vendor 1">Vendor 1</MenuItem>
                    <MenuItem value="Vendor 2">Vendor 2</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box className="form-row">
                <Typography variant="body1" className="form-label">
                  Description
                </Typography>
                <TextField
                  multiline
                  rows={3}
                  variant="outlined"
                  value={description}
                  onChange={handleDescriptionChange}
                  className="form-textarea"
                />
              </Box>
            </Box>
          </Box>
        </Grid>
      </Grid>
      <Box className="save-changes-button-container">
        <Button
          variant="contained"
          className="save-changes-button"
          onClick={handleSave}
          startIcon={<CheckIcon />}
        >
          Save Changes
        </Button>
      </Box>
    </Card>
  );
};

export default TriggerSettings;