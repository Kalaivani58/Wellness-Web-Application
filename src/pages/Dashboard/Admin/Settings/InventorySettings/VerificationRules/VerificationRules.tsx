import React, { useState } from 'react';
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
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import './VerificationRules.scss';

const VerificationRules = () => {
  const [backgroundVerification, setBackgroundVerification] = useState('required');
  const [verificationTypes, setVerificationTypes] = useState({
    email: true,
    website: true,
    call: true,
    physical: true,
  });
  const [verifierRole, setVerifierRole] = useState('Admin');

  const handleTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setVerificationTypes({
      ...verificationTypes,
      [event.target.name]: event.target.checked,
    });
  };

  const handleRoleChange = (event: SelectChangeEvent) => {
    setVerifierRole(event.target.value as string);
  };

  return (
    <Card className="verification-outer-card">
      <Box className="verification-inner-box">
        <Box className="verification-header">
          <Typography variant="subtitle1" className="verification-header__title">
            Verification Rules
          </Typography>
        </Box>

        <Box className="verification-content">
          <Grid container alignItems="center" className="verification-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="verification-section__label">
                Vendor Background Verification
              </Typography>
            </Grid>
            <Grid item xs={6} className="verification-radio-group-container">
              <FormControl>
                <RadioGroup row value={backgroundVerification} onChange={(e) => setBackgroundVerification(e.target.value)}>
                  <FormControlLabel value="required" control={<Radio checkedIcon={<CheckCircleIcon />} />} label="Required" />
                  <FormControlLabel value="not_required" control={<Radio />} label="Not Required" />
                </RadioGroup>
              </FormControl>
            </Grid>
          </Grid>

          <Divider className="verification-divider" />

          <Grid container alignItems="flex-start" className="verification-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="verification-section__label">
                Verification Types
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <FormGroup className="verification-checkbox-group">
     
                <Box className="verification-checkbox-row">
                  <FormControlLabel control={<Checkbox checked={verificationTypes.email} onChange={handleTypeChange} name="email" />} label="Email Verification" />
                  <FormControlLabel control={<Checkbox checked={verificationTypes.website} onChange={handleTypeChange} name="website" />} label="Website Check" />
                </Box>
      
                <Box className="verification-checkbox-row">
                  <FormControlLabel control={<Checkbox checked={verificationTypes.call} onChange={handleTypeChange} name="call" />} label="Call Verification" />
                  <FormControlLabel control={<Checkbox checked={verificationTypes.physical} onChange={handleTypeChange} name="physical" />} label="Physical Visit" />
                </Box>
              </FormGroup>
            </Grid>
          </Grid>

          <Divider className="verification-divider" />

          <Grid container alignItems="center" className="verification-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="verification-section__label">
                Assign Verifier Role
              </Typography>
            </Grid>
            <Grid item xs={6} className="verification-select-right-align">
              <FormControl size="small" className="verification-select-form">
                <Select value={verifierRole} onChange={handleRoleChange}>
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Manager">Manager</MenuItem>
                  <MenuItem value="Staff">Md</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Card>
  );
};

export default VerificationRules;