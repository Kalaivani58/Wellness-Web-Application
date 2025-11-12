import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    Paper
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';
import { SuppliedItem } from '../VendorConfirmOrder/VendorConfirmOrder';
import './VendorDispatchOrder.scss';

interface VendorDispatchOrderProps {
    onBack: () => void;
    onConfirm: (date: Dayjs | null) => void; // MODIFIED: To accept a date
    confirmedItems: SuppliedItem[];
    confirmedShipmentCost: number;
}

const VendorDispatchOrder: React.FC<VendorDispatchOrderProps> = ({
    onBack,
    onConfirm,
    confirmedItems,
    confirmedShipmentCost
}) => {
    const [deliveryDateTime, setDeliveryDateTime] = useState<Dayjs | null>(null);

    const [subtotal, setSubtotal] = useState(0);
    const [totalGst, setTotalGst] = useState(0);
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

        setSubtotal(currentSubtotal);
        setTotalGst(currentTotalGst);
        setTotalAmount(currentSubtotal + currentTotalGst + confirmedShipmentCost);
    }, [confirmedItems, confirmedShipmentCost]);

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Card className="vendis-dispatch-order-card">
                <CardContent className="vendis-card-content">
                    <Box className="vendis-dispatch-header">
                        <Box className="vendis-dispatch-header-left">
                            <IconButton onClick={onBack}><ArrowBackIcon /></IconButton>
                            <Typography variant="h6" className="vendis-order-id-text">Order ID: ORD123</Typography>
                        </Box>
                        <Typography variant="body1" className="vendis-date-text">Date: 29-09-2025</Typography>
                    </Box>

                    <Box className="vendis-details-container">
                        <Box className="vendis-detail-grid vendis-gym-details">
                            <Typography className="vendis-detail-label">Gym Name :</Typography>
                            <Typography className="vendis-detail-value vendis-primary">Slam</Typography>

                            <Typography className="vendis-detail-label">Gym Contact :</Typography>
                            <Typography className="vendis-detail-value vendis-primary">9023434554</Typography>

                            <Typography className="vendis-detail-label">Address :</Typography>
                            <Typography className="vendis-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                        </Box>

                        <Box className="vendis-detail-grid vendis-vendor-details">
                            <Typography className="vendis-detail-label">Vendor Name :</Typography>
                            <Typography className="vendis-detail-value vendis-primary">FitBrand Co.</Typography>

                            <Typography className="vendis-detail-label">Address :</Typography>
                            <Typography className="vendis-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                        </Box>
                    </Box>

                    <Box className="vendis-dispatch-layout-container">
                        <Box className="vendis-left-column">
                            <TableContainer component={Paper} className="vendis-items-table-container">
                                <Table>
                                    <TableHead>
                                        <TableRow className="vendis-table-header-row">
                                            <TableCell>S.No</TableCell>
                                            <TableCell>Supplied Items</TableCell>
                                            <TableCell>Base Price</TableCell>
                                            <TableCell>Final Price</TableCell>
                                            <TableCell>Quantity</TableCell>

                                            <TableCell>Specification</TableCell>
                                            <TableCell>GST %</TableCell>
                                            <TableCell>Total Amount</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {confirmedItems.map((item) => {
                                            const itemTotal = (item.finalPrice * item.quantity) * (1 + item.gst / 100);

                                            return (
                                                <TableRow key={item.sno} className="vendis-table-body-row">
                                                    <TableCell>{item.sno}</TableCell>
                                                    <TableCell>{item.item}</TableCell>
                                                    <TableCell>{formatCurrency(item.basePrice)}</TableCell>
                                                    <TableCell>{formatCurrency(item.finalPrice)}</TableCell>
                                                    <TableCell>{item.quantity}</TableCell>

                                                    <TableCell>{item.specification}</TableCell>
                                                    <TableCell>{item.gst}%</TableCell>
                                                    <TableCell>{formatCurrency(itemTotal)}</TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>

                        <Box className="vendis-right-column">
                            <Card className="vendis-payment-delivery-card">
                                <Table>
                                    <TableBody>
                                        <TableRow className="vendis-summary-body-row">
                                            <TableCell className="vendis-payment-label">Paid Amount</TableCell>
                                            <TableCell className="vendis-paid-amount-cell">{formatCurrency(totalAmount)}</TableCell>
                                        </TableRow>
                                        <TableRow className="vendis-summary-body-row">
                                            <TableCell className="vendis-payment-label">Delivery Date</TableCell>
                                            <TableCell className="vendis-paid-amount-cell">
                                                <DatePicker
                                                    value={deliveryDateTime}
                                                    onChange={(newValue) => setDeliveryDateTime(newValue)}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            variant="standard"
                                                            inputProps={{
                                                                ...params.inputProps,
                                                                placeholder: "Select Date",
                                                            }}
                                                        />
                                                    )}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </Card>

                            <Box className="vendis-summary-box">
                                <Box className="vendis-summary-item">
                                    <Typography>No of Items :</Typography>
                                    <Typography>{confirmedItems.length}</Typography>
                                </Box>
                                <Box className="vendis-summary-item">
                                    <Typography>Final Price :</Typography>
                                    <Typography>{formatCurrency(subtotal)}</Typography>
                                </Box>
                                <Box className="vendis-summary-item">
                                    <Typography>GST :</Typography>
                                    <Typography>{formatCurrency(totalGst)}   </Typography>                        
                                       </Box>
                                <Box className="vendis-summary-item">
                                    <Typography>Shipment :</Typography>
                                    <Typography>{formatCurrency(confirmedShipmentCost)}</Typography>
                                </Box>
                                <Divider className="vendis-summary-divider" />
                                <Box className="vendis-summary-item vendis-total">
                                    <Typography className="vendis-bold-label">Total :</Typography>
                                    <Typography className="vendis-bold-value">{formatCurrency(totalAmount)}</Typography>
                                </Box>
                            </Box>
                            <Button 
                                variant="contained" 
                                className="vendis-dispatch-button" 
                                onClick={() => onConfirm(deliveryDateTime)} // MODIFIED: Passes the date state
                            >
                                Confirm Dispatch
                            </Button>
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </LocalizationProvider>
    );
};

export default VendorDispatchOrder;