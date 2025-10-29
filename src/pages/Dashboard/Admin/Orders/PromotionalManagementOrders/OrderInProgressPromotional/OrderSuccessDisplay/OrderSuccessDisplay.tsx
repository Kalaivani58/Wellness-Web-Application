import React from 'react';
import { Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Link as MuiLink } from '@mui/material';
import { ArrowForward, ArrowBack } from '@mui/icons-material';
import './OrderSuccessDisplay.scss';


interface Item {
    id: number;
    name: string;
    basePrice: number;
    finalPrice: number;
    quantity: number;
    specification: string;
}

interface OrderSuccessDisplayProps {
    orderId: string;
    vendorName: string;
    vendorAddress: string;
    orderDate: string;
    items: Item[];
    totalBill: number;
    onNext: () => void;
    onBack: () => void;
}

const OrderSuccessDisplay: React.FC<OrderSuccessDisplayProps> = ({ 
    orderId,
    vendorName,
    vendorAddress,
    orderDate,
    items = [],
    totalBill,
    onNext,
    onBack,
}) => {
    const deliveryDate = '5-10-2025';
    const status = 'In-transit';

    return (
        <Box className="orderdispro-wrapper">
            <Paper className="orderdispro-main-card" elevation={2}>
                
                {/* Structure for Back Link and Order ID */}
                <Box className="orderdispro-top-section">
                    <MuiLink 
                        component="button" 
                        variant="body2" 
                        className="orderdispro-back-link" 
                        onClick={onBack}
                        underline="none"
                    >
                        <ArrowBack fontSize="small" />
                        <Typography variant="h5" className="orderdispro-id-label">Order ID : {orderId}</Typography>
                    </MuiLink>
                </Box>
              
                <Box className="orderdispro-header-info">
                    <Box className="orderdispro-left-section">
                        {/* Order ID is moved to the top section */}
                        <Typography className="header-line">Vendor Name : <span className="header-value">{vendorName}</span></Typography>
                        <Typography className="header-line">Address : <span className="header-value-light">{vendorAddress}</span></Typography>
                    </Box>
                    <Box className="orderdispro-right-section">
                        <Typography className="header-line">Date : <span className="orderdispro-date-value">{orderDate}</span></Typography>
                    </Box>
                </Box>

                <Box className="orderdispro-table-section">
                    <Paper elevation={0} className="orderdispro-table-card">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow className="orderdispro-table-header">
                                        <TableCell className="orderdispro-darker-cell">S.No.</TableCell>
                                        <TableCell>Supplied Items</TableCell>
                                        <TableCell align="center" className="orderdispro-darker-cell">Base Price</TableCell>
                                        <TableCell align="center">Final Price</TableCell>
                                        <TableCell align="center" className="orderdispro-darker-cell">Quantity</TableCell>
                                        <TableCell align="center">Specification</TableCell>
                                        <TableCell align="center" className="orderdispro-darker-cell">Supplied Image</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {items.map((item, index) => {
                                        return (
                                            <TableRow key={item.id} className="orderdispro-table-row">
                                                <TableCell className="orderdispro-darker-cell">{index + 1}</TableCell>
                                                <TableCell>{item.name}</TableCell>
                                                <TableCell align="center" className="orderdispro-darker-cell">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center" className="orderdispro-darker-cell">{item.quantity}</TableCell>
                                                <TableCell align="center">{item.specification || '---'}</TableCell>
                                                <TableCell align="center" className="orderdispro-darker-cell">
                                                    <Button variant="outlined" size="small" className="orderdispro-view-btn">View</Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>
                
                <Box className="orderdispro-summary-container">
                    <Paper className="orderdispro-amount-card" elevation={0}>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow className="orderdispro-table-header">
                                        <TableCell>Total Payment</TableCell>
                                        <TableCell align="center" className="orderdispro-darker-cell">Delivery Date</TableCell>
                                        <TableCell align="center">Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow className="orderdispro-table-row">
                                        <TableCell>₹{totalBill.toLocaleString('en-IN')}</TableCell>
                                        <TableCell align="center" className="orderdispro-darker-cell">{deliveryDate}</TableCell>
                                        <TableCell align="center">
                                            <Typography className="orderdispro-status">{status}</Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>


                <Box className="orderdispro-actions">
                    <Button 
                        variant="contained" 
                        className="orderdispro-tracking-btn"
                        onClick={onNext}
                        endIcon={<ArrowForward />}
                    >
                        See Tracking
                    </Button>
                </Box>
            </Paper>
        </Box>
    );
};

export default OrderSuccessDisplay;