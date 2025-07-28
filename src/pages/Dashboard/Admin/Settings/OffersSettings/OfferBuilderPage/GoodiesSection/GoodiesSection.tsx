import React, { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  Typography,
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import TextField from '@mui/material/TextField';

import './GoodiesSection.scss';

const GoodiesSection: React.FC = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  return (
    <Box className="goodies-section">
      <Box className="goodies-table-container">
        <table className="goodies-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Target Audience</th>
              <th>Goodies</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Membership Renewal</td>
              <td>Early Renewal</td>
              <td>
                <Button variant="outlined" className="choose-button">
                  Choose
                </Button>
              </td>
            </tr>
            <tr>
              <td>Membership Renewal</td>
              <td>Renewal</td>
              <td>
                <Button variant="outlined" className="choose-button">
                  Choose
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </Box>

      <Box className="next-button-wrapper">
        <button className="next-button" onClick={() => setShowDialog(true)}>
          Next →
        </button>
      </Box>

      <Dialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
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
              onClick={() => setShowDialog(false)}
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

export default GoodiesSection;
