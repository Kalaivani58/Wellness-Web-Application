import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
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
    TextField
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, FileUploadOutlined as FileUploadOutlinedIcon } from '@mui/icons-material';
import './VendorConfirmOrder.scss';

// This interface is important for the parent component
export interface SuppliedItem {
    sno: number;
    item: string;
    basePrice: number;
    finalPrice: number;
    quantity: number;
    specification: string;
    gst: number;
    suppliedImageName: string | null;
}

interface VendorConfirmOrderProps {
    onBack: () => void;
    // MODIFIED: onConfirm now passes the confirmed data up to the parent
    onConfirm: (confirmedItems: SuppliedItem[], confirmedShipmentCost: number) => void;
}

const initialSuppliedItems: SuppliedItem[] = [
    { sno: 1, item: 'Shaker Bottle', basePrice: 110, finalPrice: 100, quantity: 100, specification: '...', gst: 0, suppliedImageName: null },
    { sno: 2, item: 'T-Shirt', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Size Matrix (M-50, L-20, XL-30)', gst: 0, suppliedImageName: null },
    { sno: 3, item: 'Protein Powder', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Unit Matrix (500g-50, 1kg-50)', gst: 0, suppliedImageName: null }
];

const summaryItems = [
    { label: 'No of Items', value: 3 },
    { label: 'Bill', value: 'Upload' },
    { label: 'Shipment', value: '---' },
];

const VendorConfirmOrder: React.FC<VendorConfirmOrderProps> = ({ onBack, onConfirm }) => {
    // In a real app, 'initialSuppliedItems' would likely be passed in as a prop
    const [items, setItems] = useState<SuppliedItem[]>(initialSuppliedItems);
    const [shipmentCost, setShipmentCost] = useState<number>(0);
    const [totalAmount, setTotalAmount] = useState<number>(0);
    
    const [billFile, setBillFile] = useState<File | null>(null);
    const [uploadingItemIndex, setUploadingItemIndex] = useState<number | null>(null);
    const billInputRef = useRef<HTMLInputElement>(null);
    const itemImageInputRef = useRef<HTMLInputElement>(null);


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

    const handleItemImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && uploadingItemIndex !== null) {
            const newItems = [...items];
            newItems[uploadingItemIndex] = {
                ...newItems[uploadingItemIndex],
                suppliedImageName: e.target.files[0].name,
            };
            setItems(newItems);
            setUploadingItemIndex(null);
        }
    };

    const triggerItemImageUpload = (index: number) => {
        setUploadingItemIndex(index);
        itemImageInputRef.current?.click();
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
            <input 
                type="file" 
                ref={itemImageInputRef} 
                onChange={handleItemImageFileChange} 
                style={{ display: 'none' }} 
                accept="image/*"
            />

            <CardContent className="confirm-order-card-content-wrapper">
                <Box className="confirm-order-confirm-header">
                    <Box className="confirm-order-confirm-header-left">
                        <IconButton onClick={onBack}><ArrowBackIcon /></IconButton>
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
                                <TableCell>Supplied Image</TableCell>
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
                                    <TableCell>
                                        <Button 
                                            size="small" 
                                            startIcon={<FileUploadOutlinedIcon />} 
                                            onClick={() => triggerItemImageUpload(index)}
                                            className="confirm-order-upload-button"
                                        >
                                            {item.suppliedImageName || 'Upload'}
                                        </Button>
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
                                    <TableCell>{items.length}</TableCell> {/* Changed to dynamic length */}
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
             
                        <Button variant="contained" className="confirm-order-confirm-button" onClick={() => onConfirm(items, shipmentCost)}>
                            Confirm
                        </Button>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};

export default VendorConfirmOrder;