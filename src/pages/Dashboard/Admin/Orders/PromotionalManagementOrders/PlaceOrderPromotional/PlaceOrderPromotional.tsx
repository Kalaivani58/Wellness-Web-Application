import React from 'react';
import { Box, Typography, Button, Paper, Link as MuiLink, TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import { ArrowBack, ShoppingCart } from '@mui/icons-material';
import './PlaceOrderPromotional.scss';

const allItems = [
  { id: 1, name: 'Shaker Bottle', basePrice: 110, finalPrice: 100, quantity: 100, vendorName: 'FitBrand Co.', address: 'No. 45 MG Road, Indiranagar, Bengaluru—560038, Karnataka' },
  { id: 2, name: 'Gym T-Shirt', basePrice: 1500, finalPrice: 1000, quantity: 50, vendorName: 'FitBrand Co.', address: 'No. 45 MG Road, Indiranagar, Bengaluru—560038, Karnataka' },
];

interface PlaceOrderPromotionalProps {
  onBack: () => void;
  onNext: () => void;
  selectedIds: number[];
  selectedVendor: { name: string, address: string } | null;
}

const PlaceOrderPromotional: React.FC<PlaceOrderPromotionalProps> = ({ onBack, onNext, selectedIds, selectedVendor }) => {
  const itemsToDisplay = allItems.filter(item => selectedIds.includes(item.id));

  const calculateTotal = () => {
    return itemsToDisplay.reduce((total, item) => total + (item.finalPrice * item.quantity), 0);
  }

  const orderId = '#ORD123';
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');

  return (
    <Box className="plaorder-wrapper">
      <Paper className="plaorder-main-card" elevation={2}>
        <Box className="plaorder-top-section">
          <Box className="plaorder-order-header">
            <MuiLink component="button" onClick={onBack} className="plaorder-back-link">
              <ArrowBack />
            </MuiLink>
            <Typography variant="h5" className="plaorder-order-id">Order ID : {orderId}</Typography>
          </Box>
          <Box className="plaorder-date-display">
            <Typography variant="body1">Date : {currentDate}</Typography>
          </Box>
        </Box>
        <Box className="plaorder-vendor-details">
          <Typography variant="body1" className="plaorder-vendor-name">Vendor Name : {selectedVendor?.name || 'N/A'}</Typography>
          <Typography variant="body1" className="plaorder-vendor-address">Address : {selectedVendor?.address || 'N/A'}</Typography>
        </Box>
        <Box className="plaorder-table-section">
          <Paper elevation={0} className="plaorder-inner-table-card">
            <TableContainer>
              <Table size="small" className="plaorder-items-table">
                <TableHead>
                  <TableRow className="plaorder-table-header-row">
                    <TableCell>S.No.</TableCell>
                    <TableCell className="plaorder-item-cell">Items</TableCell>
                    <TableCell align="center">Base Price</TableCell>
                    <TableCell align="center">Final Price</TableCell>
                    <TableCell align="center">Quantity</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemsToDisplay.map((item, index) => (
                    <React.Fragment key={item.id}>
                      <TableRow className="plaorder-table-body-row">
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="plaorder-item-cell">{item.name}</TableCell>
                        <TableCell align="center">₹{item.basePrice}</TableCell>
                        <TableCell align="center">₹{item.finalPrice}</TableCell>
                        <TableCell align="center" className="plaorder-quantity-cell">{item.quantity}</TableCell>
                      </TableRow>
                      {index < itemsToDisplay.length - 1 && (
                        <TableRow className="plaorder-divider-row">
                          <TableCell colSpan={5} className="plaorder-divider-cell" />
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
        <Box className="plaorder-footer-section">
          <Box className="plaorder-total-amount">
            <Typography className="plaorder-item-count">No of items : {itemsToDisplay.length}</Typography>
            <Typography className="plaorder-total-label">Total : <span className="plaorder-total-value">₹{calculateTotal().toLocaleString('en-IN')}</span></Typography>
          </Box>
          <Button variant="contained" className="plaorder-place-order-btn" endIcon={<ShoppingCart />} onClick={onNext}>
            Place Order
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default PlaceOrderPromotional;