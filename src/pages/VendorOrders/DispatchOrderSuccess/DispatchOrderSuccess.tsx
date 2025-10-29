import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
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
import './DispatchOrderSuccess.scss';
import { SuppliedItem } from '../VendorConfirmOrder/VendorConfirmOrder';


interface DispatchOrderSuccessProps {
    onBack: () => void;
    onNext: () => void;
    confirmedItems: SuppliedItem[];
    confirmedShipmentCost: number;
}



const DispatchOrderSuccess: React.FC<DispatchOrderSuccessProps> = ({ 
    onBack, 
    onNext,
    confirmedItems,
    confirmedShipmentCost 
}) => {


    const [totalAmount, setTotalAmount] = useState(0);

    const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;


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
        <Card className="dispatch-success-card">
            <CardContent className="dispatch-success-card-content-wrapper">
                <Box className="dispatch-success-dispatch-header">
                    <Box className="dispatch-success-dispatch-header-left">
                        <IconButton onClick={onBack}><ArrowBackIcon /></IconButton>
                        <Typography variant="h6" className="dispatch-success-font-weight-bold">Order ID: ORD123</Typography>
                    </Box>
                    <Typography variant="body1" className="dispatch-success-font-weight-bold">Date: 29-09-2025</Typography>
                </Box>


                <Box className="dispatch-success-details-container">
                    <Box className="dispatch-success-detail-grid dispatch-success-gym-vendor-details">
                        <Typography className="dispatch-success-detail-label">Gym Name :</Typography>
                        <Typography className="dispatch-success-detail-value dispatch-success-primary">Slam</Typography>
                        
                        <Typography className="dispatch-success-detail-label">Gym Contact :</Typography>
                        <Typography className="dispatch-success-detail-value dispatch-success-primary">9023434554</Typography>
                        
                        <Typography className="dispatch-success-detail-label">Address :</Typography>
                        <Typography className="dispatch-success-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                    </Box>
                    
                    <Box className="dispatch-success-detail-grid dispatch-success-vendor-details">
                        <Typography className="dispatch-success-detail-label">Vendor Name :</Typography>
                        <Typography className="dispatch-success-detail-value dispatch-success-primary">FitBrand Co.</Typography>
                        
                        <Typography className="dispatch-success-detail-label">Address :</Typography>
                        <Typography className="dispatch-success-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                    </Box>
                </Box>
           

                <Box className="dispatch-success-main-content-layout">
                    <TableContainer component={Paper} className="dispatch-success-items-table-container">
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

                    <TableContainer component={Paper} className="dispatch-success-summary-table-container">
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
                                    <TableCell>5-10-2025</TableCell>
                                    <TableCell>Dispatched</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                <Box className="dispatch-success-next-button-container">
                    <Button variant="contained" className="dispatch-success-next-button" onClick={onNext}>
                        Next
                    </Button>
                </Box>
            </CardContent>
        </Card>
    );
};

export default DispatchOrderSuccess;