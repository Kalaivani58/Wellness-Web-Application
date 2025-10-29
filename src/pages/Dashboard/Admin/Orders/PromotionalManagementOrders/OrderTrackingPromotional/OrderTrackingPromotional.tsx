import React from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Link as MuiLink } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import './OrderTrackingPromotional.scss';


interface Item {
    id: number;
    name: string;
    quantity: number;
    basePrice: number;
    finalPrice: number;
    specification: string;
}

interface OrderTrackingPromotionalProps {
    orderId: string;
    vendorName: string;
    vendorAddress: string;
    orderDate: string;
    items: Item[];
    onBack: () => void;
    onNext: () => void; 
}

const OrderTrackingPromotional: React.FC<OrderTrackingPromotionalProps> = ({
    orderId,
    vendorName,
    vendorAddress,
    orderDate,
    items = [],
    onNext, 
    onBack,
}) => {
  
    const finalPriceTotal = items.reduce((total, item) => total + (item.finalPrice * item.quantity), 0);
    const gst = finalPriceTotal * 0.18;
    const shipment = 100;
    const totalBill = finalPriceTotal + gst + shipment;

    const deliveryDate = '5-10-2025';
    const status = 'In-transit'; 

    return (
        <Box className="ordertrackpro-wrapper">
            <Paper className="ordertrackpro-main-card" elevation={2}>
                <Box className="ordertrackpro-top-bar">
                    <MuiLink 
                        component="button" 
                        variant="body1" 
                        className="ordertrackpro-back-link" 
                        onClick={onBack}
                        underline="none"
                    >
                        <ArrowBackIcon fontSize="medium" />
                        <Typography variant="h5" component="span" className="ordertrackpro-id-label">Order ID : {orderId}</Typography>
                    </MuiLink>
                    <Typography className="ordertrackpro-date-text">Date : {orderDate}</Typography>
                </Box>
  
                <Box className="ordertrackpro-header-info">
                    <Box className="ordertrackpro-left-section">
                        <Typography className="header-line">Vendor Name : <span className="header-value">{vendorName}</span></Typography>
                        <Typography className="header-line">Address : <span className="header-value-light">{vendorAddress}</span></Typography>
                    </Box>
                </Box>
                
    
                <Box className="ordertrackpro-table-section">
                    <Paper elevation={0} className="ordertrackpro-table-card">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow className="ordertrackpro-table-header">
                                        <TableCell className="ordertrackpro-darker-cell">S.No</TableCell>
                                        <TableCell>Supplied Items</TableCell>
                                        <TableCell align="center" className="ordertrackpro-darker-cell">Base Price</TableCell>
                                        <TableCell align="center">Final Price</TableCell>
                                        <TableCell align="center" className="ordertrackpro-darker-cell">Quantity</TableCell>
                                        <TableCell align="center">Specification</TableCell>
                                        <TableCell align="center" className="ordertrackpro-darker-cell">Supplied Image</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {items.map((item, index) => {
                                        return (
                                            <TableRow key={item.id || index} className="ordertrackpro-table-row">
                                                <TableCell className="ordertrackpro-darker-cell">{index + 1}</TableCell>
                                                <TableCell>{item.name}</TableCell>
                                                <TableCell align="center" className="ordertrackpro-darker-cell">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center" className="ordertrackpro-darker-cell">{item.quantity}</TableCell>
                                                <TableCell align="center">{item.specification || '---'}</TableCell>
                                                <TableCell align="center" className="ordertrackpro-darker-cell">
                                                    <Button variant="outlined" size="small" className="ordertrackpro-view-btn">View</Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>

         
                <Box className="ordertrackpro-summary-container">
                    <Paper className="ordertrackpro-amount-card" elevation={0}>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow className="ordertrackpro-summary-table-header">
                                        <TableCell>Total Payment</TableCell>
                        
                                        <TableCell align="center" className="ordertrackpro-darker-cell">Delivery Date</TableCell>
                                        <TableCell align="center">Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow className="ordertrackpro-summary-table-row">
                                        <TableCell>₹{totalBill.toLocaleString('en-IN')}</TableCell>
                                    
                                        <TableCell align="center" className="ordertrackpro-darker-cell">{deliveryDate}</TableCell>
                                        <TableCell align="center">
                                            <Typography className="ordertrackpro-status">{status}</Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>

   
                <Box className="ordertrackpro-actions">
                    <Button 
                        variant="contained" 
                        className="product-received-btn"
                        startIcon={<CheckIcon />}
                        onClick={onNext} 
                    >
                        Product Received
                    </Button>
                </Box>

            </Paper>
        </Box>
    );
};

export default OrderTrackingPromotional;