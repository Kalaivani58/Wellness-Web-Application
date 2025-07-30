import React, { useState } from 'react';
import {
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Typography,
  Dialog,
  DialogContent,
  Button,
  TextField
} from '@mui/material';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import './VoucherSection.scss';

const voucherOptions = [
  'WELCOME10',
  'PTFLEX50',
  'WALBONUS100',
  'EARLYBIRD25',
  'GYMFESTJUN'
];

const VoucherSection: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  return (
    <Box className="voucher-section">
      <Box className="voucher-table-container">
        <table className="voucher-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Target Audience</th>
              <th>Voucher</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Membership Renewal</td>
              <td>Early Renewal</td>
              <td>
                <FormControl size="small" fullWidth>
                  <InputLabel>Select</InputLabel>
                  <Select defaultValue="" label="Select">
                    <MenuItem value="">Select</MenuItem>
                    {voucherOptions.map((voucher) => (
                      <MenuItem key={voucher} value={voucher}>
                        {voucher}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </td>
            </tr>
            <tr>
              <td>Membership Renewal</td>
              <td>Renewal</td>
              <td>
                <FormControl size="small" fullWidth>
                  <InputLabel>Select</InputLabel>
                  <Select defaultValue="" label="Select">
                    <MenuItem value="">Select</MenuItem>
                    {voucherOptions.map((voucher) => (
                      <MenuItem key={voucher} value={voucher}>
                        {voucher}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </td>
            </tr>
          </tbody>
        </table>
      </Box>

      <Box className="next-button-wrapper">
        <button className="next-button" onClick={() => setOpenDialog(true)}>
          Next →
        </button>
      </Box>

      {/* Offer Lifespan Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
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
              onClick={() => setOpenDialog(false)}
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

export default VoucherSection;
