import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import "./VendorSettings.scss";
import {
  InventorySettingsPayload,
  InventorySettingsData,
  DynamicObject,
} from "../InventorySettings";
import { Check as CheckIcon } from "@mui/icons-material";

interface VendorSettingsProps {
  settings: InventorySettingsData["vendorSettings"] | undefined;
  onSave: (data: Partial<InventorySettingsPayload>) => void;
}

const VendorSettings: React.FC<VendorSettingsProps> = ({
  settings,
  onSave,
}) => {
  const [ivrIntegration, setIvrIntegration] = useState(true);
  const [discoverySource, setDiscoverySource] = useState<DynamicObject | {}>(
    {}
  );

  useEffect(() => {
    if (settings?.ivrIntegration !== undefined) {
      setIvrIntegration(settings.ivrIntegration);
    }
    if (settings?.vendorDiscoverySource) {
      setDiscoverySource(settings.vendorDiscoverySource);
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
      ivrIntegration: ivrIntegration,
      discorveySources: discoverySource,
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
                  root: "vendor-custom-switch-root",
                  switchBase: "vendor-custom-switch-base",
                  thumb: "vendor-custom-switch-thumb",
                  track: "vendor-custom-switch-track",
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
                {Object.entries(discoverySource).map(([label, value]) => (
                  <FormControlLabel
                    key={label}
                    control={
                      <Checkbox
                        checked={Boolean(value)}
                        onChange={handleDiscoverySourceChange}
                        name={label}
                      />
                    }
                    label={label}
                  />
                ))}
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
