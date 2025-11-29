import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import "./VerificationRules.scss";
import {
  InventorySettingsPayload,
  InventorySettingsData,
  DynamicObject,
} from "../InventorySettings";
import { Check as CheckIcon } from "@mui/icons-material";

interface VerificationRulesProps {
  settings: InventorySettingsData["verificationRules"] | undefined;
  onSave: (data: Partial<InventorySettingsPayload>) => void;
}

const VerificationRules: React.FC<VerificationRulesProps> = ({
  settings,
  onSave,
}) => {
  const [backgroundVerification, setBackgroundVerification] =
    useState("required");
  const [verificationTypes, setVerificationTypes] = useState<
    DynamicObject | {}
  >({});
  const [verifierRole, setVerifierRole] = useState("Admin");

  useEffect(() => {
    if (settings?.vendorBackgroundVerification !== undefined) {
      setBackgroundVerification(
        settings.vendorBackgroundVerification === true
          ? "required"
          : "not_required"
      );
    }
    if (settings?.verificationTypes) {
      setVerificationTypes(settings.verificationTypes);
    }
    if (settings?.assignVerifierRole) {
      setVerifierRole(settings.assignVerifierRole);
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
      vendorVerification: backgroundVerification === "required",
      verificationSources: verificationTypes,
      verifierRole: verifierRole,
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
                {Object.entries(verificationTypes).map(([label, value]) => (
                  <FormControlLabel
                    key={label}
                    control={
                      <Checkbox
                        checked={Boolean(value)}
                        onChange={handleTypeChange}
                        name={label}
                      />
                    }
                    label={label}
                  />
                ))}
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
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="manager">Manager</MenuItem>
                  <MenuItem value="staff">Staff</MenuItem>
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
