import React, { useState } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogContent,
  Typography,
  TextField,
} from '@mui/material';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import './WalletPointsSection.scss';

const WalletPointsSection: React.FC = () => {
  
   const [showLifespanDialog, setShowLifespanDialog] = useState(false);
 
   const [startDate, setStartDate] = useState<Date | null>(null);
   const [endDate, setEndDate] = useState<Date | null>(null);
  const rows = [
    { service: 'Membership Renewal', audience: 'Early Renewal', points: 100 },
    { service: 'Membership Renewal', audience: 'Renewal', points: 100 },
  ];

  return (
    <>
      <Box className="wallet-points-card">
        <TableContainer component={Paper} className="wallet-table-container">
          <Table className="wallet-table">
            <TableHead>
              <TableRow>
                <TableCell>Service</TableCell>
                <TableCell>Target Audience</TableCell>
                <TableCell align="right">Wallet Points</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, idx) => (
                <TableRow key={idx}>
                  <TableCell>{row.service}</TableCell>
                  <TableCell>{row.audience}</TableCell>
                  <TableCell align="right">{row.points}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box className="wallet-next-btn-container">
           <Button className="next-button" onClick={() => setShowLifespanDialog(true)}>
                        Next →
                      </Button>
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
    
             
            </Box>
             <Box className="save-button-container">
                <Button
                  onClick={() => setShowLifespanDialog(false)}
                  variant="contained"
                  className="save-button"
                >
                  Save
                </Button>
              </Box>
          </Dialog>
    </>
  );
};

export default WalletPointsSection;
