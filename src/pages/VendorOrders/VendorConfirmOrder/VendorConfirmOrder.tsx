import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    TextField
} from '@mui/material';
import { FileUploadOutlined as FileUploadOutlinedIcon } from '@mui/icons-material';
import './VendorConfirmOrder.scss';


export interface SuppliedItem {
    sno: number;
    item: string;
    basePrice: number;
    finalPrice: number;
    quantity: number;
    specification: string;
    gst: number;
}

export interface VendorConfirmOrderProps {
    onAccept: (confirmedItems: SuppliedItem[], confirmedShipmentCost: number) => void;
    onReject: () => void;
}

const initialSuppliedItems: SuppliedItem[] = [
    { sno: 1, item: 'Shaker Bottle', basePrice: 110, finalPrice: 100, quantity: 100, specification: '...', gst: 0 },
    { sno: 2, item: 'T-Shirt', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Size Matrix (M-50, L-20, XL-30)', gst: 0 },
    { sno: 3, item: 'Protein Powder', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Unit Matrix (500g-50, 1kg-50)', gst: 0 }
];

const summaryItems = [
    { label: 'No of Items', value: 3 },
    { label: 'Bill', value: 'Upload' },
    { label: 'Shipment', value: '---' },
];

const VendorConfirmOrder: React.FC<VendorConfirmOrderProps> = ({ onAccept, onReject }) => {
    const [items, setItems] = useState<SuppliedItem[]>(initialSuppliedItems);
    const [shipmentCost, setShipmentCost] = useState<number>(0);
    const [totalAmount, setTotalAmount] = useState<number>(0);
    
    const [billFile, setBillFile] = useState<File | null>(null);
    const billInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const calculateTotal = () => {
            const itemsTotal = items.reduce((acc, item) => {
                const itemCost = item.finalPrice * item.quantity;
                const gstAmount = itemCost * (item.gst / 100);
                return acc + itemCost + gstAmount;
            }, 0);
            const newTotal = itemsTotal + shipmentCost;
            setTotalAmount(newTotal);
        };
        calculateTotal();
    }, [items, shipmentCost]);

    
    const handleItemChange = (index: number, field: 'finalPrice' | 'gst', value: string) => {
        const numericValue = parseFloat(value) || 0;
        const newItems = [...items];
        newItems[index] = {
            ...newItems[index],
            [field]: numericValue
        };
        setItems(newItems);
    };

    const handleShipmentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setShipmentCost(parseFloat(event.target.value) || 0);
    };


    const handleBillFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setBillFile(e.target.files[0]);
        }
    };

    const triggerBillUpload = () => {
        billInputRef.current?.click();
    };


    return (
        <Card className="confirm-order-card">
            <input 
                type="file" 
                ref={billInputRef} 
                onChange={handleBillFileChange} 
                style={{ display: 'none' }} 
                accept="image/*,.pdf"
            />

            <CardContent className="confirm-order-card-content-wrapper">
                <Box className="confirm-order-confirm-header">
                    <Box className="confirm-order-confirm-header-left">
                        <Typography variant="h6" className="confirm-order-font-weight-bold">Order ID: ORD123</Typography>
                    </Box>
                    <Typography variant="body1" className="confirm-order-font-weight-bold">Date: 29-09-2025</Typography>
                </Box>
                
                <Box className="confirm-order-details-container">
                    <Box className="confirm-order-detail-grid confirm-order-gym-details">
                        <Typography className="confirm-order-detail-label">Gym Name :</Typography>
                        <Typography className="confirm-order-detail-value primary">Slam</Typography>
                        
                        <Typography className="confirm-order-detail-label">Gym Contact :</Typography>
                        <Typography className="confirm-order-detail-value primary">9023434554</Typography>
                        
                        <Typography className="confirm-order-detail-label">Address :</Typography>
                        <Typography className="confirm-order-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                    </Box>
                    
                    <Box className="confirm-order-detail-grid confirm-order-vendor-details">
                        <Typography className="confirm-order-detail-label">Vendor Name :</Typography>
                        <Typography className="confirm-order-detail-value primary">FitBrand Co.</Typography>
                        
                        <Typography className="confirm-order-detail-label">Address :</Typography>
                        <Typography className="confirm-order-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                    </Box>
                </Box>

                <TableContainer component={Card} className="confirm-order-table-card">
                    <Table>
                        <TableHead>
                            <TableRow className="confirm-order-table-header-row">
                                <TableCell>S.No</TableCell>
                                <TableCell>Supplied Items</TableCell>
                                <TableCell>Base Price</TableCell>
                                <TableCell>Final Price</TableCell>
                                <TableCell>Quantity</TableCell>
                                <TableCell>Specification</TableCell>
                                <TableCell>GST %</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.map((item, index) => (
                                <TableRow key={item.sno} className="confirm-order-table-body-row">
                                    <TableCell>{item.sno}</TableCell>
                                    <TableCell>{item.item}</TableCell>
                                    <TableCell>₹{item.basePrice}</TableCell>
                                    <TableCell>
                                        <TextField
                                            type="number"
                                            variant="outlined"
                                            size="small"
                                            className="confirm-order-editable-cell-input"
                                            value={item.finalPrice}
                                            onChange={(e) => handleItemChange(index, 'finalPrice', e.target.value)}
                                            InputProps={{ startAdornment: <Typography component="span" sx={{ mr: 0.5 }}>₹</Typography> }}
                                        />
                                    </TableCell>
                                    <TableCell>{item.quantity}</TableCell>
                                    <TableCell>{item.specification}</TableCell>
                                    <TableCell>
                                        <TextField
                                            type="number"
                                            variant="outlined"
                                            size="small"
                                            className="confirm-order-editable-cell-input"
                                            value={item.gst}
                                            onChange={(e) => handleItemChange(index, 'gst', e.target.value)}
                                            InputProps={{ endAdornment: <Typography component="span" sx={{ ml: 0.5 }}>%</Typography> }}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Box className="confirm-order-bottom-actions-wrapper">
                    <Card className="confirm-order-summary-card">
                        <Table>
                            <TableHead>
                                <TableRow className="confirm-order-summary-header-row">
                                    {summaryItems.filter(item => item.label !== 'Shipment').map(item => <TableCell key={item.label}>{item.label}</TableCell>)}
                                    <TableCell> Shipment Cost</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                <TableRow className="confirm-order-summary-body-row">
                                    <TableCell>{items.length}</TableCell>
                                    <TableCell>
                                        <Button 
                                            size="small" 
                                            startIcon={<FileUploadOutlinedIcon />} 
                                            onClick={triggerBillUpload}
                                            className="confirm-order-upload-button"
                                        >
                                            {billFile?.name || 'Upload'}
                                        </Button>
                                    </TableCell>
                                    <TableCell>
                                        <TextField
                                            type="number"
                                            variant="outlined"
                                            size="small"
                                            className="confirm-order-editable-cell-input"
                                            value={shipmentCost}
                                            onChange={handleShipmentChange}
                                            InputProps={{ startAdornment: <Typography component="span" sx={{ mr: 0.5 }}>₹</Typography> }}
                                        />
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </Card>

                    <Box className="confirm-order-confirm-actions">
                        <Typography variant="h6" className="confirm-order-total-text confirm-order-font-weight-bold">
                            Total : ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Typography>
             
                        <Box className="confirm-order-buttons-row">
                            <Button 
                                variant="outlined" 
                                className="confirm-order-reject-button" 
                                onClick={onReject}
                            >
                                Reject
                            </Button>
                            <Button 
                                variant="contained" 
                                className="confirm-order-accept-button" 
                                onClick={() => onAccept(items, shipmentCost)}
                            >
                                Accept
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};

export default VendorConfirmOrder;