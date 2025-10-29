import React from 'react';
import { Box, Typography, Button, Paper, Link as MuiLink, TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import './PaymentScreenPromotional.scss';

const itemsWithAllDetails = [
  { id: 1, name: 'Shaker Bottle', basePrice: 110, finalPrice: 100, quantity: 100, specification: '---', suppliedImage: 'View' },
  { id: 2, name: 'T-Shirt', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Size Matrix (M-50, L-20, XL-30)', suppliedImage: 'View' },
  { id: 3, name: 'Protein Powder', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Unit Matrix (500g-50, 1kg-50)', suppliedImage: 'View' },
];

interface PaymentScreenPromotionalProps {
  onBack: () => void;
  selectedIds: number[];
  selectedVendor: { name: string, address: string } | null;
  onConfirmOrder: () => void;
}

const PaymentScreenPromotional: React.FC<PaymentScreenPromotionalProps> = ({ onBack, selectedIds, selectedVendor, onConfirmOrder }) => {
  const itemsToDisplay = itemsWithAllDetails.filter(item => selectedIds.includes(item.id));
  
  const finalPriceTotal = itemsToDisplay.reduce((total, item) => total + (item.finalPrice * item.quantity), 0);
  const gst = finalPriceTotal * 0.18;
  const shipment = 100;
  const totalBill = finalPriceTotal + gst + shipment;

  const orderId = 'ORD123';
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');

  return (
    <Box className="payscreen-wrapper">
      <Paper className="payscreen-main-card">
        <Box className="payscreen-top-header">
          <Box className="payscreen-order-back-section">
            <MuiLink component="button" onClick={onBack} className="payscreen-back-link">
              <ArrowBack />
            </MuiLink>
            <Typography variant="h5" className="payscreen-order-id">Order ID : {orderId}</Typography>
          </Box>
          <Typography variant="body1" className="payscreen-date">Date : {currentDate}</Typography>
        </Box>

        <Box className="payscreen-content-grid">
          <Box className="payscreen-left-column">
            <Box className="payscreen-vendor-details">
              <Typography className="payscreen-vendor-name">Vendor Name : {selectedVendor?.name || 'FitBrand Co.'}</Typography>
              <Typography className="payscreen-vendor-address">Address : {selectedVendor?.address || 'No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka'}</Typography>
            </Box>
            <TableContainer component={Paper} elevation={0} className="payscreen-table-container">
              <Table size="small">
                <TableHead>
                  <TableRow className="payscreen-table-header">
                    <TableCell>S.No</TableCell>
                    <TableCell>Supplied Items</TableCell>
                    <TableCell align="center">Base Price</TableCell>
                    <TableCell align="center">Final Price</TableCell>
                    <TableCell align="center">Quantity</TableCell>
                    <TableCell align="center">Specification</TableCell>
                    <TableCell align="center">Supplied Image</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemsToDisplay.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell align="center">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                      <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                      <TableCell align="center">{item.quantity}</TableCell>
                      <TableCell align="center">{item.specification}</TableCell>
                      <TableCell align="center">
                        <Button variant="outlined" size="small" className="payscreen-view-btn">View</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          <Box className="payscreen-right-column">
            <Paper className="payscreen-bill-section">
                <Box className="bill-section-header-container">
                    <Typography variant="body1" className="bill-section-header">Bill</Typography>
                </Box>
                <Box className="bill-section-content-container">
                    <Button variant="outlined" size="small" className="payscreen-view-btn bill-view-btn">View</Button>
                </Box>
            </Paper>

            <Box className="bill-summary-body">
              <Box className="summary-row">
                <Typography className="summary-label">No of items :</Typography>
                <Typography className="summary-value">{itemsToDisplay.length}</Typography>
              </Box>
              <Box className="summary-row">
                <Typography className="summary-label">Final Price :</Typography>
                <Typography className="summary-value">₹{finalPriceTotal.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="summary-row">
                <Typography className="summary-label">GST +18% :</Typography>
                <Typography className="summary-value">₹{gst.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="summary-row">
                <Typography className="summary-label">Shipment :</Typography>
                <Typography className="summary-value">₹{shipment.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="summary-row summary-total">
                <Typography variant="h6" className="summary-label">Total :</Typography>
                <Typography variant="h6" className="summary-value">₹{totalBill.toLocaleString('en-IN')}</Typography>
              </Box>
            </Box>
            
            <Button variant="contained" className="payscreen-confirm-order-btn" onClick={onConfirmOrder}>
                Confirm Order
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default PaymentScreenPromotional;