import React from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Link as MuiLink } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import './OrderTrackingOperational.scss';


interface Item {
    id: number;
    name: string;
    quantity: number;
    basePrice: number;
    finalPrice: number;
    specification: string;
    warranty: string;
}

interface OrderTrackingOperationalProps {
    orderId: string;
    vendorName: string;
    vendorAddress: string;
    orderDate: string;
    items: Item[];
    onBack: () => void;
    onNext: () => void;
}

const OrderTrackingOperational: React.FC<OrderTrackingOperationalProps> = ({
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
        <Box className="ordtraopr-wrapper">
            <Paper className="ordtraopr-main-card" elevation={2}>
                <Box className="ordtraopr-top-bar">
                    <MuiLink
                        component="button"
                        variant="body1"
                        className="ordtraopr-back-link"
                        onClick={onBack}
                        underline="none"
                    >
                        <ArrowBackIcon fontSize="medium" />
                        <Typography variant="h5" component="span" className="ordtraopr-id-label">Order ID : {orderId}</Typography>
                    </MuiLink>
                    <Typography className="ordtraopr-date-text">Date : {orderDate}</Typography>
                </Box>

                <Box className="ordtraopr-header-info">
                    <Box className="ordtraopr-left-section">
                        <Typography className="header-line">Vendor Name : <span className="header-value">{vendorName}</span></Typography>
                        <Typography className="header-line">Address : <span className="header-value-light">{vendorAddress}</span></Typography>
                    </Box>
                </Box>


                <Box className="ordtraopr-table-section">
                    <Paper elevation={0} className="ordtraopr-table-card">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow className="ordtraopr-table-header">
                                        <TableCell>S.No</TableCell>
                                        <TableCell>Supplied Items</TableCell>
                                        <TableCell align="center">Base Price</TableCell>
                                        <TableCell align="center">Final Price</TableCell>
                                        <TableCell align="center">Quantity</TableCell>
                                        <TableCell align="center">Specification</TableCell>
                                        <TableCell align="center">Warranty</TableCell>
                                        <TableCell align="center">Supplied Image</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {items.map((item, index) => {
                                        return (
                                            <TableRow key={item.id || index} className="ordtraopr-table-row">
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>{item.name}</TableCell>
                                                <TableCell align="center">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">{item.quantity}</TableCell>
                                                <TableCell align="center">{item.specification || '---'}</TableCell>
                                                <TableCell align="center">{item.warranty || '---'}</TableCell>
                                                <TableCell align="center">
                                                    <Button variant="outlined" size="small" className="ordtraopr-view-btn">View</Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>


                <Box className="ordtraopr-summary-container">
                    <Paper className="ordtraopr-amount-card" elevation={0}>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow className="ordtraopr-summary-table-header">
                                        <TableCell>Total Payment</TableCell>

                                        <TableCell align="center">Delivery Date</TableCell>
                                        <TableCell align="center">Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow className="ordtraopr-summary-table-row">
                                        <TableCell>₹{totalBill.toLocaleString('en-IN')}</TableCell>

                                        <TableCell align="center">{deliveryDate}</TableCell>
                                        <TableCell align="center">
                                            <Typography className="ordtraopr-status">{status}</Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>


                <Box className="ordtraopr-actions">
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

export default OrderTrackingOperational;