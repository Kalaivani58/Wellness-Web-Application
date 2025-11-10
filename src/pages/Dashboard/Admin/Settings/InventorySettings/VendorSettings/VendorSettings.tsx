import React, { useState, useEffect } from 'react';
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
  Button,
} from '@mui/material';
import './VendorSettings.scss';
import { InventorySettingsData } from '../InventorySettings';
import { Check as CheckIcon } from '@mui/icons-material';

interface VendorSettingsProps {
  settings: any;
  onSave: (data: Partial<InventorySettingsData>) => void;
}

const VendorSettings: React.FC<VendorSettingsProps> = ({
  settings,
  onSave,
}) => {
  const [ivrIntegration, setIvrIntegration] = useState(true);
  const [discoverySource, setDiscoverySource] = useState({
    google: true,
    socialMedia: true,
    referral: true,
    other: true,
  });

  useEffect(() => {
    if (settings?.ivr !== undefined) {
      setIvrIntegration(settings.ivr);
    }
    if (settings?.discovery) {
      setDiscoverySource(settings.discovery);
    }
  }, [settings]);

  const handleIvrToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIvrIntegration(event.target.checked);
  };

  const handleDiscoverySourceChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setDiscoverySource({
      ...discoverySource,
      [event.target.name]: event.target.checked,
    });
  };

  const handleSaveClick = () => {
    onSave({
      vendor: {
        ivr: ivrIntegration,
        discovery: discoverySource,
      },
    });
  };

  return (
    <Card className="vendor-outer-card">
      <Box className="vendor-inner-box">
        <Box className="vendor-header">
          <Typography variant="h6" className="vendor-header__title">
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
                classes={{
                  root: 'vendor-custom-switch-root',
                  switchBase: 'vendor-custom-switch-base',
                  thumb: 'vendor-custom-switch-thumb',
                  track: 'vendor-custom-switch-track',
                }}
              />
            </Grid>
          </Grid>

          <Divider className="vendor-divider" />

          <Grid container className="vendor-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="vendor-section__label">
                Vendor Discovery Source
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <FormGroup className="vendor-checkbox-group">
                <Box className="vendor-checkbox-row">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={discoverySource.google}
                        onChange={handleDiscoverySourceChange}
                        name="google"
                      />
                    }
                    label="Google"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={discoverySource.socialMedia}
                        onChange={handleDiscoverySourceChange}
                        name="socialMedia"
                      />
                    }
                    label="Social Media"
                  />
                </Box>
                <Box className="vendor-checkbox-row">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={discoverySource.referral}
                        onChange={handleDiscoverySourceChange}
                        name="referral"
                      />
                    }
                    label="Referral"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={discoverySource.other}
                        onChange={handleDiscoverySourceChange}
                        name="other"
                      />
                    }
                    label="Other"
                  />
                </Box>
              </FormGroup>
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

export default VendorSettings;