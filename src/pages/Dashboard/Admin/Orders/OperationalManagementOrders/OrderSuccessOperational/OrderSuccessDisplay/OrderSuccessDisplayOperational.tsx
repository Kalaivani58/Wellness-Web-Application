import React from 'react';
import { Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Link as MuiLink } from '@mui/material';
import { ArrowForward, ArrowBack } from '@mui/icons-material';
import './OrderSuccessDisplayOperational.scss';


interface Item {
    id: number;
    name: string;
    basePrice: number;
    finalPrice: number;
    quantity: number;
    specification: string;
    warranty: string;
}

interface OrderSuccessDisplayOperationalProps {
    orderId: string;
    vendorName: string;
    vendorAddress: string;
    orderDate: string;
    items: Item[];
    totalBill: number;
    onNext: () => void;
    onBack: () => void;
}

const OrderSuccessDisplayOperational: React.FC<OrderSuccessDisplayOperationalProps> = ({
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
        <Box className="orddisopr-wrapper">
            <Paper className="orddisopr-main-card" elevation={2}>


                <Box className="orddisopr-top-section">
                    <MuiLink
                        component="button"
                        variant="body2"
                        className="orddisopr-back-link"
                        onClick={onBack}
                        underline="none"
                    >
                        <ArrowBack fontSize="small" />
                        <Typography variant="h5" className="orddisopr-id-label">Order ID : {orderId}</Typography>
                    </MuiLink>
                </Box>

                <Box className="orddisopr-header-info">
                    <Box className="orddisopr-left-section">

                        <Typography className="header-line">Vendor Name : <span className="header-value">{vendorName}</span></Typography>
                        <Typography className="header-line">Address : <span className="header-value-light">{vendorAddress}</span></Typography>
                    </Box>
                    <Box className="orddisopr-right-section">
                        <Typography className="header-line">Date : <span className="orddisopr-date-value">{orderDate}</span></Typography>
                    </Box>
                </Box>

                <Box className="orddisopr-table-section">
                    <Paper elevation={0} className="orddisopr-table-card">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow className="orddisopr-table-header">
                                        <TableCell>S.No.</TableCell>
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
                                            <TableRow key={item.id} className="orddisopr-table-row">
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>{item.name}</TableCell>
                                                <TableCell align="center">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                                                <TableCell align="center">{item.quantity}</TableCell>
                                                <TableCell align="center">{item.specification || '---'}</TableCell>
                                                <TableCell align="center">{item.warranty || '---'}</TableCell>
                                                <TableCell align="center">
                                                    <Button variant="outlined" size="small" className="orddisopr-view-btn">View</Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>

                <Box className="orddisopr-summary-container">
                    <Paper className="orddisopr-amount-card" elevation={0}>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow className="orddisopr-table-header">
                                        <TableCell>Total Payment</TableCell>
                                        <TableCell align="center">Delivery Date</TableCell>
                                        <TableCell align="center">Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow className="orddisopr-table-row">
                                        <TableCell>₹{totalBill.toLocaleString('en-IN')}</TableCell>
                                        <TableCell align="center">{deliveryDate}</TableCell>
                                        <TableCell align="center">
                                            <Typography className="orddisopr-status">{status}</Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>


                <Box className="orddisopr-actions">
                    <Button
                        variant="contained"
                        className="orddisopr-tracking-btn"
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

export default OrderSuccessDisplayOperational;