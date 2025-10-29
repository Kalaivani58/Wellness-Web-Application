import React from 'react';
import { Box, Typography, Button, Paper, Link as MuiLink, TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import { ArrowBack, ArrowForward, Edit } from '@mui/icons-material';
import './PriceVerificationPromotional.scss';

// This mock data represents the state AFTER specifications have been added in the previous step.
const itemsWithSpecs = [
  { id: 1, name: 'Shaker Bottle', basePrice: 110, finalPrice: 100, quantity: 100, specification: '---' },
  { id: 2, name: 'T-Shirt', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Size Matrix (M-50, L-20, XL-30)' },
  { id: 3, name: 'Protein Powder', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Unit Matrix (500g-50, 1kg-50)' },
];

interface PriceVerificationPromotionalProps {
  onBack: () => void;
  onNext: () => void;
  selectedIds: number[];
  selectedVendor: { name: string, address: string } | null;
}

const PriceVerificationPromotional: React.FC<PriceVerificationPromotionalProps> = ({ onBack, onNext, selectedIds, selectedVendor }) => {
  const itemsToDisplay = itemsWithSpecs.filter(item => selectedIds.includes(item.id));
  const orderId = '#ORD123';
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');

  return (
    <Box className="priceverpromo-wrapper">
      <Paper className="priceverpromo-main-card" elevation={2}>
        <Box className="priceverpromo-top-section">
          <Box className="priceverpromo-header">
            <MuiLink component="button" onClick={onBack} className="priceverpromo-back-link">
              <ArrowBack />
            </MuiLink>
            <Typography variant="h5" className="priceverpromo-page-title">Price Verification / Link Sent</Typography>
          </Box>
          <Box className="priceverpromo-order-info">
            <Typography variant="body1">Order ID : {orderId}</Typography>
            <Typography variant="body1">Date : {currentDate}</Typography>
          </Box>
        </Box>
        <Box className="priceverpromo-vendor-details">
          <Typography variant="body1" className="priceverpromo-vendor-name">Vendor Name : {selectedVendor?.name || 'N/A'}</Typography>
          <Typography variant="body1" className="priceverpromo-vendor-address">Address : {selectedVendor?.address || 'N/A'}</Typography>
        </Box>
        <Box className="priceverpromo-table-section">
          <Paper elevation={0} className="priceverpromo-inner-table-card">
            <TableContainer>
              <Table size="small" className="priceverpromo-items-table">
                <TableHead>
                  <TableRow className="priceverpromo-table-header-row">
                    <TableCell>S.No</TableCell>
                    <TableCell>Supplied Items</TableCell>
                    <TableCell align="center">Base Price</TableCell>
                    <TableCell align="center">Final Price</TableCell>
                    <TableCell align="center">Quantity</TableCell>
                    <TableCell align="center">Specification</TableCell>
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemsToDisplay.map((item, index) => (
                    <TableRow key={item.id} className="priceverpromo-table-body-row">
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell align="center">₹{item.basePrice}</TableCell>
                      <TableCell align="center">₹{item.finalPrice}</TableCell>
                      <TableCell align="center">{item.quantity}</TableCell>
                      <TableCell align="center">{item.specification}</TableCell>
                      <TableCell align="center">
                        {item.specification !== '---' ? (
                          <Button 
                            variant="outlined" 
                            size="small" 
                            sx={{minWidth: 'auto', padding: '6px', borderColor: 'transparent'}}
                          >
                            <Edit sx={{color: '#777'}} />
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
        <Box className="priceverpromo-footer-section">
          <Button variant="contained" className="priceverpromo-send-link-btn" endIcon={<ArrowForward />} onClick={onNext}>
            Send Link
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default PriceVerificationPromotional;