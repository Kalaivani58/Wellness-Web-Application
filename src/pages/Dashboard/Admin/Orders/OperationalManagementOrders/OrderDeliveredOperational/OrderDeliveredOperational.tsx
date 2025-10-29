import React from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Link as MuiLink } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import './OrderDeliveredOperational.scss';

interface Item {
    id: number;
    name: string;
    quantity: number;
    basePrice: number;
    finalPrice: number;
    specification: string;
    warranty: string;
}

interface OrderDeliveredOperationalProps {
    orderId: string;
    vendorName: string;
    vendorAddress: string;
    orderDate: string;
    items: Item[];
    onBack: () => void;
}

const OrderDeliveredOperational: React.FC<OrderDeliveredOperationalProps> = ({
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
        <Box className="ordelopr-wrapper">
            <Paper className="ordelopr-main-card" elevation={2}>

                <Box className="ordelopr-top-bar">
                    <MuiLink
                        component="button"
                        variant="body1"
                        className="ordelopr-back-link"
                        onClick={onBack}
                        underline="none"
                    >
                        <ArrowBackIcon fontSize="medium" />
                        <Typography variant="h5" component="span" className="ordelopr-id-label">Order ID : {orderId}</Typography>
                    </MuiLink>
                    <Typography className="ordelopr-date-text">Date : {orderDate}</Typography>
                </Box>

                <Box className="ordelopr-header-info">
                    <Box className="ordelopr-left-section">
                        <Typography className="header-line">Vendor Name : <span className="header-value">{vendorName}</span></Typography>
                        <Typography className="header-line">Address : <span className="header-value-light">{vendorAddress}</span></Typography>
                    </Box>
                </Box>

                <Box className="ordelopr-table-section">
                    <Paper elevation={0} className="ordelopr-table-card">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow className="ordelopr-table-header">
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
                                            <TableRow key={item.id || index} className="ordelopr-table-row">
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>{item.name}</TableCell>
                                                <TableCell align="center">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">{item.quantity}</TableCell>
                                                <TableCell align="center">{item.specification || '---'}</TableCell>
                                                <TableCell align="center">{item.warranty || '---'}</TableCell>
                                                <TableCell align="center">
                                                    <Button variant="outlined" size="small" className="ordelopr-view-btn">View</Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>

                <Box className="ordelopr-summary-container">
                    <Paper className="ordelopr-amount-card" elevation={0}>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow className="ordelopr-summary-table-header">
                                        <TableCell>Total Payment</TableCell>
                                        <TableCell align="center">Delivery Date</TableCell>
                                        <TableCell align="center">Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow className="ordelopr-summary-table-row">
                                        <TableCell>₹{totalPaymentSummary.toLocaleString('en-IN')}</TableCell>
                                        <TableCell align="center">{deliveryDateSummary}</TableCell>
                                        <TableCell align="center">
                                            <Typography className="ordelopr-status">{statusSummary}</Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>

                <Box className="ordelopr-message-container">
                    <Typography variant="h6" className="ordelopr-message">
                        The Order is Received !
                    </Typography>
                </Box>

            </Paper>
        </Box>
    );
};

export default OrderDeliveredOperational;