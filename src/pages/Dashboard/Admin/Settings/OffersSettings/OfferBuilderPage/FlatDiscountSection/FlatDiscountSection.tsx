import React, { useState } from 'react';
import {
  Box,
  Typography,
  Checkbox,
  FormControlLabel,
  TextField,
  Slider,
  Dialog,
  DialogContent,
  Button,

} from '@mui/material';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import './FlatDiscountSection.scss';

const FlatDiscountSection: React.FC = () => {
  const [useActualPrice, setUseActualPrice] = useState(false);
  const [usePreviousPrice, setUsePreviousPrice] = useState(false);
  const [showLifespanDialog, setShowLifespanDialog] = useState(false);

  const [actualPrice] = useState('₹24,000');
  const [customerPays] = useState('₹21,600');
  const [discountPercent, setDiscountPercent] = useState(20);
  const [priceReduction, setPriceReduction] = useState(0);

  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  

  const discountMarks = [
    { value: 0, label: '0%' },
    { value: 10, label: '10%' },
    { value: 20, label: '20%' },
    { value: 30, label: '30%' },
    { value: 40, label: '40%' },
    { value: 50, label: '50%' },
    { value: 60, label: '60%' },
    { value: 70, label: '70%' },
    { value: 80, label: '80%' },
    { value: 90, label: '90%' },
    { value: 100, label: '100%' },
  ];

  const reductionMarks = [
    { value: -50, label: '-50' },
    { value: -40, label: '-40' },
    { value: -30, label: '-30' },
    { value: -20, label: '-20' },
    { value: -10, label: '-10' },
    { value: 0, label: '0' },
    { value: 10, label: '+10' },
    { value: 20, label: '+20' },
    { value: 30, label: '+30' },
    { value: 40, label: '+40' },
    { value: 50, label: '+50' }
  ];

  return (
    <Box className="flat-discount-section">

      <FormControlLabel
        control={
          <Checkbox
            checked={useActualPrice}
            onChange={(e) => setUseActualPrice(e.target.checked)}
          />
        }
        label="Use Actual Price"
        className="checkbox-label"
      />

      {useActualPrice && (
        <Box className="discount-block">
          <Box className="input-row">
            <Typography className="input-label">Actual Price</Typography>
            <TextField
              value={actualPrice}
              variant="outlined"
              size="small"
              InputProps={{ readOnly: true }}
              className="readonly-field"
            />
          </Box>

          <Typography className="slider-title">Discount Range</Typography>
          <Slider
            value={discountPercent}
            onChange={(_, val) => setDiscountPercent(val as number)}
            marks={discountMarks}
            min={0}
            max={100}
            className="blue-slider"
          />

          <Box className="input-row">
            <Typography className="input-label">Customer Pays</Typography>
            <TextField
              value={customerPays}
              variant="outlined"
              size="small"
              InputProps={{ readOnly: true }}
              className="readonly-field"
            />
          </Box>
        </Box>
      )}

      <div className="divider" />

      <FormControlLabel
        control={
          <Checkbox
            checked={usePreviousPrice}
            onChange={(e) => setUsePreviousPrice(e.target.checked)}
          />
        }
        label="Use Previous Plan Price"
        className="checkbox-label"
      />

      {usePreviousPrice && (
        <Box className="discount-block">
          <Box className="slider-labels">
            <Typography className="negative-range">Negative Range</Typography>
            <Typography className="positive-range">Positive Range</Typography>
          </Box>

          <Typography className="slider-title center-text">Reduction</Typography>
          <Slider
            value={priceReduction}
            onChange={(_, val) => setPriceReduction(val as number)}
            marks={reductionMarks}
            min={-50}
            max={50}
            className="blue-slider"
            track={false}
            valueLabelDisplay="on"
            valueLabelFormat={(value) => value > 0 ? `+${value}` : `${value}`}
          />
        </Box>
      )}

      <Box className="next-button-wrapper">
        <button className="next-button" onClick={() => setShowLifespanDialog(true)}>
          Next →
        </button>
      </Box>

      <Dialog
        open={showLifespanDialog}
        onClose={() => setShowLifespanDialog(false)}
        fullWidth
        maxWidth="sm"
      >
        <Box className="offer-lifespan-card">
          <Box className="card-header">
            <Typography className="card-title">Set Offer Lifespan</Typography>
          </Box>

          <DialogContent className="card-content">
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <Box className="date-row">
                <Typography className="date-label">Start Date</Typography>
                <DateTimePicker
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  renderInput={(params) => (
                    <TextField {...params} size="small" variant="outlined" fullWidth />
                  )}
                />
              </Box>

              <Box className="date-row">
                <Typography className="date-label">End Date </Typography>
                <DateTimePicker
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  renderInput={(params) => (
                    <TextField {...params} size="small" variant="outlined" fullWidth />
                  )}
                />
              </Box>
            </LocalizationProvider>
          </DialogContent>
          <Box className="save-button-container">
            <Button onClick={() => setShowLifespanDialog(false)} variant="contained" className="save-button">Save</Button>
          </Box>
        </Box>
      </Dialog>
    </Box>
  );
};

export default FlatDiscountSection;