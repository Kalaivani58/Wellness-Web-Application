import React, { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  Typography,
  IconButton,
  TextField,
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

import './GoodiesSection.scss';

const initialItems = [
  { id: 1, name: 'Gym Shaker Bottle', sku: 'SKU-GYM-SHD1', stock: 120, quantity: 2 },
  { id: 2, name: 'T-Shirt', sku: 'SKU-TSHL-01', stock: 300, quantity: 2 },
];

const GoodiesSection: React.FC = () => {
  const [showDateDialog, setShowDateDialog] = useState(false);
  const [showGoodieDialog, setShowGoodieDialog] = useState(false);

  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [goodies, setGoodies] = useState(initialItems);

  const handleQuantityChange = (id: number, delta: number) => {
    setGoodies((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(0, item.quantity + delta) }
          : item
      )
    );
  };

  return (
    <Box className="goodies-section">
      {/* Table */}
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
                <Button variant="outlined" className="choose-button">Choose</Button>
              </td>
            </tr>
            <tr>
              <td>Membership Renewal</td>
              <td>Renewal</td>
              <td>
                <Button variant="outlined" className="choose-button">Choose</Button>
              </td>
            </tr>
          </tbody>
        </table>
      </Box>

      {/* Footer Buttons */}
      <Box className="button-group">
        <Button className="add-button" onClick={() => setShowGoodieDialog(true)}>Add +</Button>
        <Button className="next-button" onClick={() => setShowDateDialog(true)}>Next →</Button>
      </Box>

      {/* Add Goodie Dialog - Updated to match image */}
      <Dialog 
        open={showGoodieDialog} 
        onClose={() => setShowGoodieDialog(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          style: {
            backgroundColor: 'transparent',
            boxShadow: 'none',
            overflow: 'visible'
          }
        }}
      >
        <Box className="goodie-popup-card">
          <Box className="goodie-popup-header">
            <IconButton 
              className="close-button"
              onClick={() => setShowGoodieDialog(false)}
              size="small"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          <Box className="goodie-popup-content">
            <Box className="goodie-popup-table-container">
              <table className="goodie-popup-table">
                <thead>
                  <tr>
                    <th>Goodie Item</th>
                    <th>SKU</th>
                    <th>Stock Available</th>
                    <th>No of Item</th>
                  </tr>
                </thead>
                <tbody>
                  {goodies.map((item) => (
                    <tr key={item.id}>
                      <td className="goodie-name">{item.name}</td>
                      <td className="goodie-sku">{item.sku}</td>
                      <td className="goodie-stock">{item.stock}</td>
                      <td>
                        <Box className="quantity-control-popup">
                          <Box className="quantity-wrapper">
                            <IconButton 
                              size="small" 
                              className="quantity-btn minus-btn"
                              onClick={() => handleQuantityChange(item.id, -1)}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                            <span className="quantity-display">{item.quantity}</span>
                            <IconButton 
                              size="small" 
                              className="quantity-btn plus-btn"
                              onClick={() => handleQuantityChange(item.id, 1)}
                            >
                              <AddIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>

            <Box className="popup-footer-buttons">
              <Button className="popup-add-btn">
                Add +
              </Button>
              <Button 
                className="popup-save-btn" 
                onClick={() => setShowGoodieDialog(false)}
              >
                Save ✓
              </Button>
            </Box>
          </Box>
        </Box>
      </Dialog>

      {/* Date Dialog */}
      <Dialog open={showDateDialog} onClose={() => setShowDateDialog(false)} fullWidth maxWidth="sm">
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
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                />
              </Box>

              <Box className="date-row">
                <Typography className="date-label">End Date</Typography>
                <DateTimePicker
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                />
              </Box>
            </LocalizationProvider>
          </DialogContent>
          <Box className="save-button-container">
            <Button onClick={() => setShowDateDialog(false)} variant="contained" className="save-button">Save</Button>
          </Box>
        </Box>
        
      </Dialog>
    </Box>
  );
};

export default GoodiesSection;