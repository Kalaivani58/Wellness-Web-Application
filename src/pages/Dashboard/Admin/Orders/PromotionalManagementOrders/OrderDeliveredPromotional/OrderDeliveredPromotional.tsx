import React from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Link as MuiLink } from '@mui/material'; 
import ArrowBackIcon from '@mui/icons-material/ArrowBack'; 
import './OrderDeliveredPromotional.scss';

interface Item {
    id: number; 
    name: string;
    quantity: number;
    basePrice: number;
    finalPrice: number;
    specification: string; 
}

interface OrderDeliveredPromotionalProps {
    orderId: string;
    vendorName: string;
    vendorAddress: string;
    orderDate: string;
    items: Item[];
    onBack: () => void; 
}

const OrderDeliveredPromotional: React.FC<OrderDeliveredPromotionalProps> = ({
    orderId,
    vendorName,
    vendorAddress,
    orderDate,
    items = [],
    onBack, 
}) => {
    const finalPriceTotal = items.reduce((total, item) => total + (item.finalPrice * item.quantity), 0);
    const gst = finalPriceTotal * 0.18;
    const shipment = 100;
    const totalBill = finalPriceTotal + gst + shipment;
    const totalPaymentSummary = totalBill;
    const deliveryDateSummary = '5-10-2025';
    const statusSummary = 'Received';

    return (
        <Box className="orderdelpro-wrapper">
            <Paper className="orderdelpro-main-card" elevation={2}>

                <Box className="orderdelpro-top-bar">
                    <MuiLink 
                        component="button" 
                        variant="body1" 
                        className="orderdelpro-back-link" 
                        onClick={onBack}
                        underline="none"
                    >
                        <ArrowBackIcon fontSize="medium" />
                        <Typography variant="h5" component="span" className="orderdelpro-id-label">Order ID : {orderId}</Typography>
                    </MuiLink>
                    <Typography className="orderdelpro-date-text">Date : {orderDate}</Typography>
                </Box>

                <Box className="orderdelpro-header-info">
                    <Box className="orderdelpro-left-section">
                        <Typography className="header-line">Vendor Name : <span className="header-value">{vendorName}</span></Typography>
                        <Typography className="header-line">Address : <span className="header-value-light">{vendorAddress}</span></Typography>
                    </Box>
                </Box>

                <Box className="orderdelpro-table-section">
                    <Paper elevation={0} className="orderdelpro-table-card">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow className="orderdelpro-table-header">
                                        <TableCell className="orderdelpro-darker-cell">S.No</TableCell>
                                        <TableCell>Supplied Items</TableCell>
                                        <TableCell align="center" className="orderdelpro-darker-cell">Base Price</TableCell>
                                        <TableCell align="center">Final Price</TableCell>
                                        <TableCell align="center" className="orderdelpro-darker-cell">Quantity</TableCell>
                                        <TableCell align="center">Specification</TableCell>
                                        <TableCell align="center" className="orderdelpro-darker-cell">Supplied Image</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {items.map((item, index) => {
                                        return (
                                            <TableRow key={item.id || index} className="orderdelpro-table-row">
                                                <TableCell className="orderdelpro-darker-cell">{index + 1}</TableCell>
                                                <TableCell>{item.name}</TableCell>
                                                <TableCell align="center" className="orderdelpro-darker-cell">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center" className="orderdelpro-darker-cell">{item.quantity}</TableCell>
                                                <TableCell align="center">{item.specification || '---'}</TableCell>
                                                <TableCell align="center" className="orderdelpro-darker-cell">
                                                    <Button variant="outlined" size="small" className="orderdelpro-view-btn">View</Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>

                <Box className="orderdelpro-summary-container">
                    <Paper className="orderdelpro-amount-card" elevation={0}>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow className="orderdelpro-summary-table-header">
                                        <TableCell>Total Payment</TableCell>
                                        <TableCell align="center" className="orderdelpro-darker-cell">Delivery Date</TableCell>
                                        <TableCell align="center">Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow className="orderdelpro-summary-table-row">
                                        <TableCell>₹{totalPaymentSummary.toLocaleString('en-IN')}</TableCell>
                                        <TableCell align="center" className="orderdelpro-darker-cell">{deliveryDateSummary}</TableCell>
                                        <TableCell align="center">
                                            <Typography className="orderdelpro-status">{statusSummary}</Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>

                <Box className="orderdelpro-message-container">
                    <Typography variant="h6" className="orderdelpro-message">
                        The Order is Received !
                    </Typography>
                </Box>

            </Paper>
        </Box>
    );
};

export default OrderDeliveredPromotional;