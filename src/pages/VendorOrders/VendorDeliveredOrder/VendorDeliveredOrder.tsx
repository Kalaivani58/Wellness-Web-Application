import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
  
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Paper
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import './VendorDeliveredOrder.scss';
import { SuppliedItem } from '../VendorConfirmOrder/VendorConfirmOrder';
import dayjs, { Dayjs } from 'dayjs';

interface VendorDeliveredOrderProps {
    onBack: () => void;
    confirmedItems: SuppliedItem[];
    confirmedShipmentCost: number;
    deliveryDate: Dayjs | null;
}

const VendorDeliveredOrder: React.FC<VendorDeliveredOrderProps> = ({ 
    onBack,
    confirmedItems,
    confirmedShipmentCost,
    deliveryDate
}) => { 
    
    const [totalAmount, setTotalAmount] = useState(0);

    const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    // MODIFIED: More robust check
    const formatDate = (date: Dayjs | null) => {
        const d = dayjs(date); // Create dayjs object
        if (d.isValid()) { // Check if it's a valid date
            return d.format('DD-MM-YYYY');
        }
        return 'N/A'; // Return N/A for null, undefined, or invalid dates
    };

    useEffect(() => {
        let currentSubtotal = 0;
        let currentTotalGst = 0;

        confirmedItems.forEach(item => {
            const itemSubtotal = item.finalPrice * item.quantity;
            const itemGst = itemSubtotal * (item.gst / 100);
            currentSubtotal += itemSubtotal;
            currentTotalGst += itemGst;
        });

        setTotalAmount(currentSubtotal + currentTotalGst + confirmedShipmentCost);
    }, [confirmedItems, confirmedShipmentCost]);
    
    return (
        <Card className="del-ord-card">
            <CardContent className="del-ord-card-content-wrapper">
                <Box className="del-ord-header">
                    <Box className="del-ord-header-left">
                        <IconButton onClick={onBack}><ArrowBackIcon /></IconButton>
                        <Typography variant="h6" className="del-ord-font-weight-bold">Order ID: ORD123</Typography>
                    </Box>
                    <Typography variant="body1" className="del-ord-font-weight-bold">Date: 29-09-2025</Typography>
                </Box>

                <Box className="del-ord-details-container">
                    <Box className="del-ord-detail-grid del-ord-gym-vendor-details">
                        <Typography className="del-ord-detail-label">Gym Name :</Typography>
                        <Typography className="del-ord-detail-value del-ord-primary">Slam</Typography>
                        
                        <Typography className="del-ord-detail-label">Gym Contact :</Typography>
                        <Typography className="del-ord-detail-value del-ord-primary">9023434554</Typography>
                        
                        <Typography className="del-ord-detail-label">Address :</Typography>
                        <Typography className="del-ord-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                    </Box>
                    
                    <Box className="del-ord-detail-grid del-ord-vendor-details">
                        <Typography className="del-ord-detail-label">Vendor Name :</Typography>
                        <Typography className="del-ord-detail-value del-ord-primary">FitBrand Co.</Typography>
                        
                        <Typography className="del-ord-detail-label">Address :</Typography>
                        <Typography className="del-ord-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                    </Box>
                </Box>

                <Box className="del-ord-main-content-layout">
                    <TableContainer component={Paper} className="del-ord-items-table-container">
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>S.No</TableCell>
                                    <TableCell>Supplied Items</TableCell>
                                    <TableCell>Base Price</TableCell>
                                    <TableCell>Final Price</TableCell>
                                    <TableCell>Quantity</TableCell>
                                    <TableCell>Specification</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {confirmedItems.map((item) => (
                                    <TableRow key={item.sno}>
                                        <TableCell>{item.sno}</TableCell>
                                        <TableCell>{item.item}</TableCell>
                                        <TableCell>{formatCurrency(item.basePrice)}</TableCell>
                                        <TableCell>{formatCurrency(item.finalPrice)}</TableCell>
                                        <TableCell>{item.quantity}</TableCell>
                                        <TableCell>{item.specification}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <TableContainer component={Paper} className="del-ord-summary-table-container">
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Total Payment</TableCell>
                                    <TableCell>Delivery Date</TableCell>
                                    <TableCell>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                <TableRow>
                                    <TableCell>{formatCurrency(totalAmount)}</TableCell>
                                    <TableCell>{formatDate(deliveryDate)}</TableCell>
                                    <TableCell>Delivered</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                <Box className="del-ord-delivered-message-container">
                    <Typography variant="h5" className="del-ord-delivered-message">
                        The Order is Delivered !
                    </Typography>
                </Box>

            </CardContent>
        </Card>
    );
};

export default VendorDeliveredOrder;