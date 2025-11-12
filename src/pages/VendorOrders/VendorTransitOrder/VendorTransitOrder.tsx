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
    Paper,
    FormControl,
    Select,
    MenuItem,
    SelectChangeEvent
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import './VendorTransitOrder.scss';
import { SuppliedItem } from '../VendorConfirmOrder/VendorConfirmOrder';
import dayjs, { Dayjs } from 'dayjs';

interface VendorTransitOrderProps {
    onBack: () => void;
    onNext: () => void; 
    confirmedItems: SuppliedItem[];
    confirmedShipmentCost: number;
    deliveryDate: Dayjs | null;
}

const VendorTransitOrder: React.FC<VendorTransitOrderProps> = ({ 
    onBack, 
    onNext, 
    confirmedItems,
    confirmedShipmentCost,
    deliveryDate
}) => {
    
    const [totalAmount, setTotalAmount] = useState(0);
    const [status, setStatus] = useState('Dispatched');

    const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    const formatDate = (date: Dayjs | null) => {
        const d = dayjs(date); 
        if (d.isValid()) { 
            return d.format('DD-MM-YYYY');
        }
        return 'N/A';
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

    const handleStatusChange = (event: SelectChangeEvent<string>) => {
        setStatus(event.target.value);
    };

    return (
        <Card className="trans-ord-card">
            <CardContent className="trans-ord-card-content-wrapper">
                <Box className="trans-ord-header">
                    <Box className="trans-ord-header-left">
                        <IconButton onClick={onBack}><ArrowBackIcon /></IconButton>
                        <Typography variant="h6" className="trans-ord-font-weight-bold">Order ID: ORD123</Typography>
                    </Box>
                    <Typography variant="body1" className="trans-ord-font-weight-bold">Date: 29-09-2025</Typography>
                </Box>

                <Box className="trans-ord-details-container">
                    <Box className="trans-ord-detail-grid trans-ord-gym-vendor-details">
                        <Typography className="trans-ord-detail-label">Gym Name :</Typography>
                        <Typography className="trans-ord-detail-value trans-ord-primary">Slam</Typography>
                        
                        <Typography className="trans-ord-detail-label">Gym Contact :</Typography>
                        <Typography className="trans-ord-detail-value trans-ord-primary">9023434554</Typography>
                        
                        <Typography className="trans-ord-detail-label">Address :</Typography>
                        <Typography className="trans-ord-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                    </Box>
                    
                    <Box className="trans-ord-detail-grid trans-ord-vendor-details">
                        <Typography className="trans-ord-detail-label">Vendor Name :</Typography>
                        <Typography className="trans-ord-detail-value trans-ord-primary">FitBrand Co.</Typography>
                        
                        <Typography className="trans-ord-detail-label">Address :</Typography>
                        <Typography className="trans-ord-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                    </Box>
                </Box>

                <Box className="trans-ord-main-content-layout">
                    <TableContainer component={Paper} className="trans-ord-items-table-container">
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

                    <TableContainer component={Paper} className="trans-ord-summary-table-container">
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
                                    <TableCell>
                                        <FormControl size="small" variant="outlined" sx={{ minWidth: 120 }}>
                                            <Select
                                                value={status}
                                                onChange={handleStatusChange}
                                            >
                                                <MenuItem value="Dispatch">Dispatched</MenuItem>
                                                <MenuItem value="Transit">Transit</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                <Box className="trans-ord-next-button-container">
                    <Button 
                        variant="contained" 
                        className="trans-ord-next-button" 
                        onClick={onNext} 
                        disabled 
                    >
                        Next
                    </Button>
                </Box> 
            </CardContent>
        </Card>
    );
};

export default VendorTransitOrder;