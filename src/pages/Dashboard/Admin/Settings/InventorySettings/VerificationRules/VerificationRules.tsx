import React, { useState, useEffect } from 'react';
import {
  Card,
  Box,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormGroup,
  Checkbox,
  Select,
  MenuItem,
  Divider,
  Grid,
  FormControl,
  SelectChangeEvent,
  Button,
} from '@mui/material';
import './VerificationRules.scss';
import { InventorySettingsData } from '../InventorySettings';
import { Check as CheckIcon } from '@mui/icons-material';

interface VerificationRulesProps {
  settings: any;
  onSave: (data: Partial<InventorySettingsData>) => void;
}

const VerificationRules: React.FC<VerificationRulesProps> = ({
  settings,
  onSave,
}) => {
  const [backgroundVerification, setBackgroundVerification] =
    useState('required');
  const [verificationTypes, setVerificationTypes] = useState({
    email: true,
    website: true,
    call: true,
    physical: true,
  });
  const [verifierRole, setVerifierRole] = useState('Admin');

  useEffect(() => {
    if (settings?.backgroundVerification) {
      setBackgroundVerification(settings.backgroundVerification);
    }
    if (settings?.verificationTypes) {
      setVerificationTypes(settings.verificationTypes);
    }
    if (settings?.verifierRole) {
      setVerifierRole(settings.verifierRole);
    }
  }, [settings]);

  const handleTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setVerificationTypes({
      ...verificationTypes,
      [event.target.name]: event.target.checked,
    });
  };

  const handleVerificationChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setBackgroundVerification(event.target.value);
  };

  const handleRoleChange = (event: SelectChangeEvent) => {
    setVerifierRole(event.target.value as string);
  };

  const handleSaveClick = () => {
    onSave({
      verification: {
        backgroundVerification: backgroundVerification,
        verificationTypes: verificationTypes,
        verifierRole: verifierRole,
      },
    });
  };

  return (
    <Card className="verification-outer-card">
      <Box className="verification-inner-box">
        <Box className="verification-header">
          <Typography variant="h6" className="verification-header__title">
            Verification Rules
          </Typography>
        </Box>
        <Box className="verification-content">
          <Grid container alignItems="center" className="verification-section">
            <Grid item xs={6}>
              <Typography
                variant="body1"
                className="verification-section__label"
              >
                Vendor Background Verification
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <RadioGroup
                row
                value={backgroundVerification}
                onChange={handleVerificationChange}
                className="verification-radio-group-container"
              >
                <FormControlLabel
                  value="required"
                  control={<Radio />}
                  label="Required"
                />
                <FormControlLabel
                  value="not_required"
                  control={<Radio />}
                  label="Not Required"
                />
              </RadioGroup>
            </Grid>
          </Grid>

          <Divider className="verification-divider" />

          <Grid container className="verification-section">
            <Grid item xs={6}>
              <Typography
                variant="body1"
                className="verification-section__label"
              >
                Verification Types
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <FormGroup className="verification-checkbox-group">
                <Box className="verification-checkbox-row">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={verificationTypes.email}
                        onChange={handleTypeChange}
                        name="email"
                      />
                    }
                    label="Email Verification"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={verificationTypes.website}
                        onChange={handleTypeChange}
                        name="website"
                      />
                    }
                    label="Website Check"
                  />
                </Box>

                <Box className="verification-checkbox-row">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={verificationTypes.call}
                        onChange={handleTypeChange}
                        name="call"
                      />
                    }
                    label="Call Verification"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={verificationTypes.physical}
                        onChange={handleTypeChange}
                        name="physical"
                      />
                    }
                    label="Physical Visit"
                  />
                </Box>
              </FormGroup>
            </Grid>
          </Grid>

          <Divider className="verification-divider" />

          <Grid container alignItems="center" className="verification-section">
            <Grid item xs={6}>
              <Typography
                variant="body1"
                className="verification-section__label"
              >
                Assign Verifier Role
              </Typography>
            </Grid>
            <Grid item xs={6} className="verification-select-right-align">
              <FormControl size="small" className="verification-select-form">
                <Select value={verifierRole} onChange={handleRoleChange}>
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Manager">Manager</MenuItem>
                  <MenuItem value="Staff">Staff</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>
      </Box>
      <Box className="card-save-button-container">
        <Button
          variant="contained"
          className="save-settings-button"
          onClick={handleSaveClick}
          startIcon={<CheckIcon />}
        >
          Save
        </Button>
      </Box>
    </Card>
  );
};

export default VerificationRules;