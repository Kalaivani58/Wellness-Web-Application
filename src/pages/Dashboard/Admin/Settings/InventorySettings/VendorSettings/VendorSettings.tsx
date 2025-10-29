import React, { useState } from 'react';
import {
  Card,
  Box,
  Typography,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Switch,
  Divider,
  Grid,
} from '@mui/material';
import './VendorSettings.scss';

const VendorSettings = () => {
  const [ivrIntegration, setIvrIntegration] = useState(true);
  const [discoverySource, setDiscoverySource] = useState({
    google: true,
    socialMedia: true,
    referral: true,
    other: true,
  });

  const handleIvrToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIvrIntegration(event.target.checked);
  };

  const handleDiscoverySourceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDiscoverySource({
      ...discoverySource,
      [event.target.name]: event.target.checked,
    });
  };

  return (
    <Card className="vendor-outer-card">
      <Box className="vendor-inner-box">
        <Box className="vendor-header">
          <Typography variant="subtitle1" className="vendor-header__title">
            Vendor Settings
          </Typography>
        </Box>

        <Box className="vendor-content">
          <Grid container alignItems="center" className="vendor-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="vendor-section__label">
                IVR Integration
              </Typography>
            </Grid>
            <Grid item xs={6} className="vendor-item-right-align">
              <Switch
                checked={ivrIntegration}
                onChange={handleIvrToggle}
                name="ivrIntegration"
                disableRipple
                classes={{
                  root: 'vendor-custom-switch-root',
                  switchBase: 'vendor-custom-switch-base',
                  thumb: 'vendor-custom-switch-thumb',
                  track: 'vendor-custom-switch-track',
                  checked: 'Mui-checked',
                }}
              />
            </Grid>
          </Grid>

          <Divider className="vendor-divider" />

          <Grid container alignItems="flex-start" className="vendor-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="vendor-section__label">
                Vendor Discovery Source
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <FormGroup className="vendor-checkbox-group">
                <Box className="vendor-checkbox-row">
                  <FormControlLabel
                    control={<Checkbox checked={discoverySource.google} onChange={handleDiscoverySourceChange} name="google" />}
                    label="Google"
                  />
                  <FormControlLabel
                    control={<Checkbox checked={discoverySource.socialMedia} onChange={handleDiscoverySourceChange} name="socialMedia" />}
                    label="Social Media"
                  />
                </Box>
                <Box className="vendor-checkbox-row">
                  <FormControlLabel
                    control={<Checkbox checked={discoverySource.referral} onChange={handleDiscoverySourceChange} name="referral" />}
                    label="Referral"
                  />
                  <FormControlLabel
                    control={<Checkbox checked={discoverySource.other} onChange={handleDiscoverySourceChange} name="other" />}
                    label="Other"
                  />
                </Box>
              </FormGroup>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Card>
  );
};

export default VendorSettings;