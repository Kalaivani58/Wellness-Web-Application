import React, { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  MenuItem,
  Select,
  TextField,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  Slider,
  Checkbox,
  FormControlLabel,
} from '@mui/material';

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

const PlanPricing: React.FC = () => {
  const [planName, setPlanName] = useState('Gold Annual');
  const [duration, setDuration] = useState('12 months');
  const [actualPrice, setActualPrice] = useState('₹24,000');
  const [stdPercent, setStdPercent] = useState<number>(20);
  const [initialOffer, setInitialOffer] = useState('₹21,600');
  const [disableAI, setDisableAI] = useState(false);
  const [finalRange, setFinalRange] = useState<number[]>([10, 25]);
  const [finalRangeMinPrice, setFinalRangeMinPrice] = useState('₹20,520');
  const [finalRangeMaxPrice, setFinalRangeMaxPrice] = useState('₹18,360');

   const [showLifespanDialog, setShowLifespanDialog] = useState(false);
 
   const [startDate, setStartDate] = useState<Date | null>(null);
   const [endDate, setEndDate] = useState<Date | null>(null);

  const handleStdPercentChange = (_event: Event, newValue: number | number[]) => {
    setStdPercent(newValue as number);
    const price = parseFloat(actualPrice.replace(/[₹,]/g, ''));
    if (!isNaN(price)) {
      setInitialOffer(`₹${(price * (1 - (newValue as number) / 100)).toLocaleString('en-IN')}`);
    }
  };

  const handleFinalRangeChange = (_event: Event, newValue: number | number[]) => {
    setFinalRange(newValue as number[]);
    const price = parseFloat(actualPrice.replace(/[₹,]/g, ''));
    if (!isNaN(price)) {
      const [min, max] = newValue as number[];
      setFinalRangeMinPrice(`₹${(price * (1 - min / 100)).toLocaleString('en-IN')}`);
      setFinalRangeMaxPrice(`₹${(price * (1 - max / 100)).toLocaleString('en-IN')}`);
    }
  };

  const stdPercentMarks = Array.from({ length: 11 }, (_, i) => ({
    value: i * 10,
    label: `${i * 10}%`,
  }));

  const finalRangeMarks = Array.from({ length: 11 }, (_, i) => ({
    value: i * 5,
    label: `${i * 5}%`,
  }));

  return (
    <Box className="right-panel-card">
      <Typography variant="h6" className="section-title">Plan Basics</Typography>

      <Box className="plan-basics-grid">
        <Box className="plan-basic-item">
          <Typography className="plan-basic-label">Plan Name</Typography>
          <TextField
            variant="outlined"
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            fullWidth
            className="plan-basic-value-field"
          />
        </Box>

        <Box className="plan-basic-item">
          <Typography className="plan-basic-label">Duration</Typography>
          <FormControl variant="outlined" className="plan-basic-value-field">
            <Select
              value={duration}
              onChange={(e) => setDuration(e.target.value as string)}
              IconComponent={KeyboardArrowDownIcon}
            >
              <MenuItem value="1 month">1 Month</MenuItem>
              <MenuItem value="3 months">3 Months</MenuItem>
              <MenuItem value="6 months">6 Months</MenuItem>
              <MenuItem value="12 months">12 Months</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box className="plan-basic-item">
          <Typography className="plan-basic-label">Actual Price</Typography>
          <TextField
            variant="outlined"
            value={actualPrice}
            onChange={(e) => setActualPrice(e.target.value)}
            fullWidth
            className="plan-basic-value-field"
          />
        </Box>
      </Box>

      <Typography variant="h6" className="section-title">Discount Framework</Typography>

      <Box className="discount-section">
        <Box className="discount-item">
          <Typography className="discount-label">Std %</Typography>
          <Box className="slider-and-value-container">
            <Slider
              value={stdPercent}
              onChange={handleStdPercentChange}
              valueLabelDisplay="on"
              marks={stdPercentMarks}
              min={0}
              max={100}
              className="discount-slider"
            />
          </Box>
        </Box>

        <Box className="initial-offer-row">
          <Typography variant="body1" className="initial-offer-label">Initial Offer</Typography>
          <TextField
            variant="outlined"
            value={initialOffer}
            className="initial-offer-field"
            size="small"
          />
        </Box>
      </Box>

      <FormControlLabel
        control={
          <Checkbox
            checked={disableAI}
            onChange={(e) => setDisableAI(e.target.checked)}
            name="disableAI"
            color="primary"
          />
        }
        label="Disable AI"
        className="disable-ai-checkbox"
      />

      <Box className="discount-section">
        <Box className="discount-item">
          <Typography variant="body1" className="discount-label">Final Range</Typography>
          <Box className="slider-and-value-container">
            <Slider
              value={finalRange}
              onChange={handleFinalRangeChange}
              valueLabelDisplay="on"
              marks={finalRangeMarks}
              min={0}
              max={50}
              className="discount-slider"
            />
          </Box>
        </Box>

        <Box className="final-range-values">
          <TextField
            variant="outlined"
            value={finalRangeMinPrice} 
            className="final-range-field"
            size="small"
          /> 
          <Typography className="to-label">-</Typography>
          <TextField
            variant="outlined"
            value={finalRangeMaxPrice}
            className="final-range-field"
            size="small"
          />

          <DialogActions className="value-rules-dialog-actions">
            <Button
              variant="contained"
              className="next-button"
              endIcon={<ArrowForwardIcon />}
              onClick={() => setShowLifespanDialog(true)}
            >
              Next
            </Button>
          </DialogActions>
        </Box>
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
                        <Typography className="date-label">End Date</Typography>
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
                    <Button
                      onClick={() => setShowLifespanDialog(false)}
                      variant="contained"
                      className="save-button"
                    >
                      Save
                    </Button>
                  </Box>
                </Box>
                 
              </Dialog>
    </Box>
  );
};

export default PlanPricing;

