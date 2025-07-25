import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Switch,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';

import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import DeleteIcon from '@mui/icons-material/Delete';

import './OfferRedeem.scss'; // ✅ Ensure SCSS import is present

interface RedeemItem {
  id: number;
  redeemOption: string;
  pointsRequired: number;
  validityPeriod: string;
  maxQuantity: string | number;
  active: boolean;
}

const OfferRedeem: React.FC = () => {
  const [redeemName, setRedeemName] = useState('');
  const [pointsRequiredInput, setPointsRequiredInput] = useState<number | ''>('');
  const [validityDate, setValidityDate] = useState('');
  const [maxQuantityInput, setMaxQuantityInput] = useState<number | ''>('');
  const [activeInput, setActiveInput] = useState(false);
  const [maxRedemptions, setMaxRedemptions] = useState<number | ''>(2);
  const [allowInAppOnly, setAllowInAppOnly] = useState(true);

  const [redeemItems, setRedeemItems] = useState<RedeemItem[]>([
    {
      id: 1,
      redeemOption: '1 Free Class Booking',
      pointsRequired: 100,
      validityPeriod: '01/05/2025 – 31/12/2025',
      maxQuantity: 'Unlimited',
      active: true,
    },
    {
      id: 2,
      redeemOption: '1-Month Free Gym Membership',
      pointsRequired: 100,
      validityPeriod: '01/05/2025 – 31/12/2025',
      maxQuantity: 50,
      active: true,
    },
    {
      id: 3,
      redeemOption: '₹200 Voucher',
      pointsRequired: 100,
      validityPeriod: '01/05/2025 – 31/12/2025',
      maxQuantity: 100,
      active: true,
    },
  ]);


  const handleDeleteItem = (id: number) => {
    setRedeemItems(redeemItems.filter((item) => item.id !== id));
  };

  const handleToggleActive = (id: number) => {
    setRedeemItems(
      redeemItems.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item
      )
    );
  };

  const handleResetInputs = () => {
    setRedeemName('');
    setPointsRequiredInput('');
    setValidityDate('');
    setMaxQuantityInput('');
    setActiveInput(false);
  };

  return (
    <Box className="page-wrapper">
      <Box className="main-offer-redeem-card">
        {/* Wallet Redeem Settings */}
        <Box className="redeem-section-card">
          <Typography variant="h5" component="h1" className="section-title-settings">
            Wallet Redeem Settings
          </Typography>

          {/* Input Section */}
          <Box className="redeem-input-card-content">
            <Box className="redeem-input-header">
              <Typography>Redeem Option</Typography>
              <Typography>Points Required</Typography>
              <Typography>Validity Period</Typography>
              <Typography>Max Quantity</Typography>
              <Typography>Active</Typography>
              <Typography>Reset</Typography>
            </Box>
            <Box className="redeem-input-fields-row">
              <TextField
                label="Enter Name"
                variant="outlined"
                size="small"
                value={redeemName}
                onChange={(e) => setRedeemName(e.target.value)}
                className="input-field"
              />
              <TextField
                label="Enter Number"
                variant="outlined"
                size="small"
                type="number"
                value={pointsRequiredInput}
                onChange={(e) => setPointsRequiredInput(Number(e.target.value))}
                className="input-field"
              />
              <TextField
                label="Set Date"
                variant="outlined"
                size="small"
                type="text"
                value={validityDate}
                onChange={(e) => setValidityDate(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <IconButton size="small">
                      <CalendarTodayIcon />
                    </IconButton>
                  ),
                }}
                className="input-field date-field"
              />
              <TextField
                label="Enter Number"
                variant="outlined"
                size="small"
                type="number"
                value={maxQuantityInput}
                onChange={(e) => setMaxQuantityInput(Number(e.target.value))}
                className="input-field"
              />
              <Box className="switch-wrapper">
                <Switch checked={activeInput} onChange={(e) => setActiveInput(e.target.checked)} />
              </Box>
              <IconButton onClick={handleResetInputs} className="reset-button">
                <RestartAltIcon />
              </IconButton>
            </Box>
          </Box>

       
         <Box className="add-button-container">
                  <Button
                    variant="contained"
                    color="success"
                    size="small"
                    className="add-btn"
                  >
                    Add +
                  </Button>
                </Box>
        </Box>

        {/* Redemption Rules */}
        <Box className="redeem-section-card">
          <Typography variant="h5" component="h2" className="section-title">
            Redemption Rules
          </Typography>
          <Box className="redemption-rules-content">
            <Box className="rule-item">
              <Typography variant="body1">Max Redemptions per Member / Month</Typography>
              <TextField
                type="number"
                value={maxRedemptions}
                onChange={(e) => setMaxRedemptions(Number(e.target.value))}
                size="small"
                className="rule-input"
              />
            </Box>
            <Box className="rule-item">
              <Typography variant="body1">Allow Redemption in App Only</Typography>
              <Switch
                checked={allowInAppOnly}
                onChange={(e) => setAllowInAppOnly(e.target.checked)}
              />
            </Box>
          </Box>
        </Box>

        {/* Redeem Items List */}
        <Box className="redeem-section-card">
          <Typography variant="h5" component="h2" className="section-title-settings">
            Redeem Items List
          </Typography>
          <TableContainer component={Paper} className="redeem-items-table-container">
            <Table className="redeem-items-table">
              <TableHead className="table-header">
                <TableRow>
                  <TableCell className="table-header-cell">Redeem Option</TableCell>
                  <TableCell className="table-header-cell">Points Required</TableCell>
                  <TableCell className="table-header-cell">Validity Period</TableCell>
                  <TableCell className="table-header-cell">Max Quantity</TableCell>
                  <TableCell className="table-header-cell">Active</TableCell>
                  <TableCell className="table-header-cell">Delete</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {redeemItems.map((item) => (
                  <TableRow key={item.id} className="table-row">
                    <TableCell className="centered-cell">{item.redeemOption}</TableCell>
                    <TableCell className="centered-cell">{item.pointsRequired}</TableCell>
                    <TableCell className="centered-cell">{item.validityPeriod}</TableCell>
                    <TableCell className="centered-cell">{item.maxQuantity}</TableCell>
                    <TableCell className="centered-cell">
                      <Switch
                        checked={item.active}
                        onChange={() => handleToggleActive(item.id)}
                      />
                    </TableCell>
                    <TableCell className="centered-cell">
                      <IconButton onClick={() => handleDeleteItem(item.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>
    </Box>
  );
};

export default OfferRedeem;
