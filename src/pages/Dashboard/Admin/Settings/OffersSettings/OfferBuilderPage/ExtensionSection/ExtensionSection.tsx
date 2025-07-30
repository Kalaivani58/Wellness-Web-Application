import React, { useState } from 'react';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  TextField,
  Paper,
  Dialog,
  DialogContent,
  Button,
} from '@mui/material';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import './ExtensionSection.scss';

const ExtensionSection: React.FC = () => {
  const [extensionDuration, setExtensionDuration] = useState(1);
  const [showLifespanDialog, setShowLifespanDialog] = useState(false);

  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  return (
    <>
      <Paper elevation={2} className="extension-card">
        <Box className="extension-section">
          <Box className="section-block">
            <Typography className="section-title">Plan Basics</Typography>

            <Box className="field-row">
              <Typography className="field-label">Plan Name</Typography>
              <TextField
                size="small"
                variant="outlined"
                value="6 Months"
                InputProps={{ readOnly: true }}
                className="compact-input"
              />
            </Box>

            <Box className="field-row">
              <Typography className="field-label">Extension Duration</Typography>
              <Select
                size="small"
                value={extensionDuration}
                onChange={(e) => setExtensionDuration(Number(e.target.value))}
                className="compact-input"
              >
                <MenuItem value={1}>1 month</MenuItem>
                <MenuItem value={2}>2 months</MenuItem>
                <MenuItem value={3}>3 months</MenuItem>
              </Select>
            </Box>
          </Box>

          <Box className="extension-next-btn">
            <Button className="next-button" onClick={() => setShowLifespanDialog(true)}>
              Next →
            </Button>
          </Box>
        </Box>
      </Paper>

 
      <Dialog
        open={showLifespanDialog}
        onClose={() => setShowLifespanDialog(false)}
        fullWidth
        maxWidth="sm"
     
        PaperProps={{ className: 'offer-lifespan-dialog' }}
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
    </>
  );
};

export default ExtensionSection;
