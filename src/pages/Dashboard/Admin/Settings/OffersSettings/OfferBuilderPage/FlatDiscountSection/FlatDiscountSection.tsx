import React, { useState } from 'react';
import {
  Box,
  Typography,
  Checkbox,
  FormControlLabel,
  TextField,
  Slider
} from '@mui/material';
import './FlatDiscountSection.scss';

const FlatDiscountSection: React.FC = () => {
  const [useActualPrice, setUseActualPrice] = useState(false);
  const [usePreviousPrice, setUsePreviousPrice] = useState(false);

  const [actualPrice] = useState('₹24,000');
  const [customerPays] = useState('₹21,600');
  const [discountPercent, setDiscountPercent] = useState(20);
  const [priceReduction, setPriceReduction] = useState(-10);

  const discountMarks = [
    { value: 0, label: '0%' },
    { value: 20, label: '20%' },
    { value: 40, label: '40%' },
    { value: 60, label: '60%' },
    { value: 80, label: '80%' },
    { value: 100, label: '100%' }
  ];

  const reductionMarks = [
    { value: -50, label: '-50' },
    { value: -25, label: '-25' },
    { value: 0, label: '0' },
    { value: 25, label: '25' },
    { value: 50, label: '50' }
  ];

  const handleDiscountChange = (_: Event, newValue: number | number[]) => {
    setDiscountPercent(newValue as number);
  };

  const handleReductionChange = (_: Event, newValue: number | number[]) => {
    setPriceReduction(newValue as number);
  };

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
            onChange={handleDiscountChange}
            marks={discountMarks}
            min={0}
            max={100}
            valueLabelDisplay="off"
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
            onChange={handleReductionChange}
            marks={reductionMarks}
            min={-50}
            max={50}
            valueLabelDisplay="off"
            className="blue-slider"
          />
        </Box>
      )}

      <Box className="next-button-wrapper">
        <button className="next-button">Next →</button>
      </Box>
    </Box>
  );
};

export default FlatDiscountSection;
