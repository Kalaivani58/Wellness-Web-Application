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
  Switch,
  Divider,
  Grid,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import './OrderPaymentSettings.scss';

const OrderPaymentSettings = () => {
  const [gstSourceAlwaysVendor, setGstSourceAlwaysVendor] = useState(true);
  const [shipmentCostEntry, setShipmentCostEntry] = useState('vendor_provides');
  const [paymentModes, setPaymentModes] = useState({
    upi: true,
    bankTransfer: true,
    cashCheque: false,
    creditDebitCard: true,
    netBanking: true,
  });

  const handleGstSourceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setGstSourceAlwaysVendor(event.target.checked);
  };

  const handleShipmentCostChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setShipmentCostEntry(event.target.value);
  };

  const handlePaymentModeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPaymentModes({
      ...paymentModes,
      [event.target.name]: event.target.checked,
    });
  };

  return (
    <Card className="pay-outer-card">
      <Box className="pay-inner-box">
        <Box className="pay-header">
          <Typography variant="subtitle1" className="pay-header__title">
            Order & Payment Settings
          </Typography>
        </Box>

        <Box className="pay-content">
          <Grid container alignItems="center" className="pay-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="pay-section__label">
                GST Source
              </Typography>
            </Grid>
            <Grid item xs={6} className="pay-gst-source-right">
              <Typography variant="body2" className="pay-gst-text">
                Always Vendor
              </Typography>
              <Switch
                checked={gstSourceAlwaysVendor}
                onChange={handleGstSourceChange}
                name="gstSource"
                disableRipple
                classes={{
                  root: 'pay-custom-switch-root',
                  switchBase: 'pay-custom-switch-base',
                  thumb: 'pay-custom-switch-thumb',
                  track: 'pay-custom-switch-track',
                  checked: 'Mui-checked',
                }}
              />
            </Grid>
          </Grid>

          <Divider className="pay-divider" />

          <Grid container alignItems="flex-start" className="pay-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="pay-section__label">
                Shipment Cost Entry
              </Typography>
            </Grid>
            <Grid item xs={6} className="pay-shipment-entry-right">
              <RadioGroup
                value={shipmentCostEntry}
                onChange={handleShipmentCostChange}
                className="pay-radio-group"
              >
                <FormControlLabel
                  value="gym_enters_manually"
                  control={<Radio />}
                  label="Gym enters manually"
                />
                <FormControlLabel
                  value="vendor_provides"
                  control={<Radio checkedIcon={<CheckCircleIcon />} />}
                  label="Vendor provides"
                />
              </RadioGroup>
            </Grid>
          </Grid>

          <Divider className="pay-divider" />

          <Grid container alignItems="flex-start" className="pay-section">
            <Grid item xs={6}>
              <Typography variant="body1" className="pay-section__label">
                Allowed Payment Modes
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <FormGroup className="pay-payment-modes-group">

                <Box className="pay-payment-modes-row">
                  <FormControlLabel
                    control={<Checkbox checked={paymentModes.upi} onChange={handlePaymentModeChange} name="upi" />}
                    label="UPI"
                  />
                  <FormControlLabel
                    control={<Checkbox checked={paymentModes.bankTransfer} onChange={handlePaymentModeChange} name="bankTransfer" />}
                    label="Bank Transfer"
                  />
                </Box>
    
                <Box className="pay-payment-modes-row">
                  <FormControlLabel
                    control={<Checkbox checked={paymentModes.cashCheque} onChange={handlePaymentModeChange} name="cashCheque" />}
                    label="Cash / Cheque"
                  />
                  <FormControlLabel
                    control={<Checkbox checked={paymentModes.creditDebitCard} onChange={handlePaymentModeChange} name="creditDebitCard" />}
                    label="Credit / Debit Card"
                  />
                </Box>
    
                <Box className="pay-payment-modes-row">
                  <FormControlLabel
                    control={<Checkbox checked={paymentModes.netBanking} onChange={handlePaymentModeChange} name="netBanking" />}
                    label="Net Banking"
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

export default OrderPaymentSettings;