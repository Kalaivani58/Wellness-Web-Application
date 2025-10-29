import React from 'react';
import { Box, Typography, Button, Paper, Link as MuiLink, TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import { ArrowBack, ArrowForward, Edit } from '@mui/icons-material';
import './PriceVerificationOperational.scss';


const itemsWithSpecs = [
  { id: 1, name: 'Shaker Bottle', basePrice: 110, finalPrice: 100, quantity: 100, specification: '---', warranty: 'yes' },
  { id: 2, name: 'T-Shirt', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Size Matrix (M-50, L-20, XL-30)', warranty: 'no' },
  { id: 3, name: 'Protein Powder', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Unit Matrix (500g-50, 1kg-50)', warranty: 'yes' },
];

interface PriceVerificationOperationalProps {
  onBack: () => void;
  onNext: () => void;
  selectedIds: number[];
  selectedVendor: { name: string, address: string } | null;
}

const PriceVerificationOperational: React.FC<PriceVerificationOperationalProps> = ({ onBack, onNext, selectedIds, selectedVendor }) => {
  const itemsToDisplay = itemsWithSpecs.filter(item => selectedIds.includes(item.id));
  const orderId = '#ORD123';
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');

  return (
    <Box className="priceveropr-wrapper">
      <Paper className="priceveropr-main-card" elevation={2}>
        <Box className="priceveropr-top-section">
          <Box className="priceveropr-header">
            <MuiLink component="button" onClick={onBack} className="priceveropr-back-link">
              <ArrowBack />
            </MuiLink>
            <Typography variant="h5" className="priceveropr-page-title">Price Verification / Link Sent</Typography>
          </Box>
          <Box className="priceveropr-order-info">
            <Typography variant="body1">Order ID : {orderId}</Typography>
            <Typography variant="body1">Date : {currentDate}</Typography>
          </Box>
        </Box>
        <Box className="priceveropr-vendor-details">
          <Typography variant="body1" className="priceveropr-vendor-name">Vendor Name : {selectedVendor?.name || 'N/A'}</Typography>
          <Typography variant="body1" className="priceveropr-vendor-address">Address : {selectedVendor?.address || 'N/A'}</Typography>
        </Box>
        <Box className="priceveropr-table-section">
          <Paper elevation={0} className="priceveropr-inner-table-card">
            <TableContainer>
              <Table size="small" className="priceveropr-items-table">
                <TableHead>
                  <TableRow className="priceveropr-table-header-row">
                    <TableCell>S.No</TableCell>
                    <TableCell>Supplied Items</TableCell>
                    <TableCell align="center">Base Price</TableCell>
                    <TableCell align="center">Final Price</TableCell>
                    <TableCell align="center">Quantity</TableCell>
                    <TableCell align="center">Specification</TableCell>
                    <TableCell align="center">Warranty</TableCell>
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemsToDisplay.map((item, index) => (
                    <TableRow key={item.id} className="priceveropr-table-body-row">
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell align="center">₹{item.basePrice}</TableCell>
                      <TableCell align="center">₹{item.finalPrice}</TableCell>
                      <TableCell align="center">{item.quantity}</TableCell>
                      <TableCell align="center">{item.specification}</TableCell>
                      <TableCell align="center">{item.warranty}</TableCell>
                      <TableCell align="center">
                        {item.specification !== '---' ? (
                          <Button 
                            variant="outlined" 
                            size="small" 
                            className="priceveropr-action-btn"
                          >
                            <Edit />
                          </Button>
                        ) : ( '---' )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
        <Box className="priceveropr-footer-section">
          <Button variant="contained" className="priceveropr-send-link-btn" endIcon={<ArrowForward />} onClick={onNext}>
            Send Link
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default PriceVerificationOperational;