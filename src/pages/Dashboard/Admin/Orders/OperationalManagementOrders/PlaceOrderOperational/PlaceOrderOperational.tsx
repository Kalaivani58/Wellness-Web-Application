import React from 'react';
import { Box, Typography, Button, Paper, Link as MuiLink, TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import { ArrowBack, ShoppingCart } from '@mui/icons-material';
import './PlaceOrderOperational.scss';

const allItems = [
  { id: 1, name: 'Shaker Bottle', basePrice: 110, finalPrice: 100, quantity: 100, vendorName: 'FitBrand Co.', address: 'No. 45 MG Road, Indiranagar, Bengaluru—560038, Karnataka', warranty: 'Yes' },
  { id: 2, name: 'Gym T-Shirt', basePrice: 1500, finalPrice: 1000, quantity: 50, vendorName: 'FitBrand Co.', address: 'No. 45 MG Road, Indiranagar, Bengaluru—560038, Karnataka', warranty: 'No' },
];

interface PlaceOrderOperationalProps {
  onBack: () => void;
  onNext: () => void;
  selectedIds: number[];
  selectedVendor: { name: string, address: string } | null;
}

const PlaceOrderOperational: React.FC<PlaceOrderOperationalProps> = ({ onBack, onNext, selectedIds, selectedVendor }) => {
  const itemsToDisplay = allItems.filter(item => selectedIds.includes(item.id));

  const calculateTotal = () => {
    return itemsToDisplay.reduce((total, item) => total + item.finalPrice * item.quantity, 0);
  };

  const orderId = '#ORD123';
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');

  return (
    <Box className="plaodropr-wrapper">
      <Paper className="plaodropr-main-card" elevation={2}>
        <Box className="plaodropr-top-section">
          <Box className="plaodropr-order-header">
            <MuiLink component="button" onClick={onBack} className="plaodropr-back-link">
              <ArrowBack />
            </MuiLink>
            <Typography variant="h5" className="plaodropr-order-id">Order ID : {orderId}</Typography>
          </Box>
          <Box className="plaodropr-date-display">
            <Typography variant="body1">Date : {currentDate}</Typography>
          </Box>
        </Box>
        <Box className="plaodropr-vendor-details">
          {selectedVendor && (
            <>
              <Typography variant="h6" className="plaodropr-vendor-name">{selectedVendor.name}</Typography>
              <Typography variant="body2" className="plaodropr-vendor-address">{selectedVendor.address}</Typography>
            </>
          )}
        </Box>
        <Box className="plaodropr-table-section">
          <Paper className="plaodropr-inner-table-card" elevation={0}>
            <TableContainer>
              <Table className="plaodropr-items-table">
                <TableHead>
                  <TableRow className="plaodropr-table-header-row">
                    <TableCell align="center" className="plaodropr-darker-cell">S.No</TableCell>
                    <TableCell>Items</TableCell>
                    <TableCell align="center" className="plaodropr-darker-cell">Base Price</TableCell>
                    <TableCell align="center">Final Price</TableCell>
                    <TableCell align="center" className="plaodropr-darker-cell">Quantity</TableCell>
                    <TableCell align="center">Warranty</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemsToDisplay.map((item, index) => (
                    <React.Fragment key={item.id}>
                      <TableRow className="plaodropr-table-body-row">
                        <TableCell align="center" className="plaodropr-darker-cell">{index + 1}</TableCell>
                        <TableCell className="plaodropr-item-cell">{item.name}</TableCell>
                        <TableCell align="center" className="plaodropr-darker-cell">₹{item.basePrice}</TableCell>
                        <TableCell align="center">₹{item.finalPrice}</TableCell>
                        <TableCell align="center" className="plaodropr-darker-cell plaodropr-quantity-cell">{item.quantity}</TableCell>
                        <TableCell align="center">{item.warranty}</TableCell>
                      </TableRow>
                      {index < itemsToDisplay.length - 1 && (
                        <TableRow className="plaodropr-divider-row">
                          <TableCell colSpan={6} className="plaodropr-divider-cell" />
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
        <Box className="plaodropr-footer-section">
          <Box className="plaodropr-total-amount">
            <Typography className="plaodropr-item-count">No of items : {itemsToDisplay.length}</Typography>
            <Typography className="plaodropr-total-label">Total : <span className="plaodropr-total-value">₹{calculateTotal().toLocaleString('en-IN')}</span></Typography>
          </Box>
          <Button variant="contained" className="plaodropr-place-order-btn" endIcon={<ShoppingCart />} onClick={onNext}>
            Place Order
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default PlaceOrderOperational;