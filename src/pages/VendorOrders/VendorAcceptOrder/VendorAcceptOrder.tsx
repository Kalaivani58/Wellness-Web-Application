import React, { useState } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    Step,
    StepIconProps,
    StepLabel,
    Stepper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';
import { Check } from '@mui/icons-material';
import './VendorAcceptOrder.scss';
import VendorConfirmOrder, { SuppliedItem } from '../VendorConfirmOrder/VendorConfirmOrder';
import VendorDispatchOrder from '../VendorDispatchOrder/VendorDispatchOrder';
import DispatchOrderSuccess from '../DispatchOrderSuccess/DispatchOrderSuccess';
import VendorTransitOrder from '../VendorTransitOrder/VendorTransitOrder';
import VendorDeliveredOrder from '../VendorDeliveredOrder/VendorDeliveredOrder';

const orderItems = [
    { sno: 1, item: 'Shaker Bottle', basePrice: 110, finalPrice: 100, quantity: 100, specification: '...' },
    { sno: 2, item: 'T-Shirt', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Size Matrix (M-50, L-20, XL-30)' },
    { sno: 3, item: 'Protein Powder', basePrice: 110, finalPrice: 100, quantity: 100, specification: 'Unit Matrix (500g-50, 1kg-50)' }
];

const steps = ['Order Review', 'Post-Acceptance', 'Payment Received', 'Tracking', 'Order Delivered'];

function ColorStepIcon(props: StepIconProps) {
  const { active, completed, className } = props;
  const rootClasses = `acptord-color-step-icon-root ${active ? 'active' : ''} ${completed ? 'completed' : ''} ${className || ''}`;

  return (
    <Box className={rootClasses.trim()}>
      {completed ? <Check className="acptord-step-check-icon" /> : props.icon}
    </Box>
  );
}

const VendorAcceptOrder: React.FC = () => {
    const [activeStep, setActiveStep] = useState(0);

    const [confirmedItems, setConfirmedItems] = useState<SuppliedItem[]>([]);
    const [confirmedShipmentCost, setConfirmedShipmentCost] = useState(0);

    const handleNext = () => setActiveStep(prev => prev + 1);
    const handleBack = () => setActiveStep(prev => prev - 1);
    
    const handleConfirmAndNext = (items: SuppliedItem[], shipmentCost: number) => {
        setConfirmedItems(items);
        setConfirmedShipmentCost(shipmentCost);
        handleNext();
    };

    const handleDispatchConfirm = () => {
        setActiveStep(3); 
    };

    const renderStepContent = () => {
        switch (activeStep) {
            case 0:
                return (
                    <Card className="acptord-order-card">
                        <CardContent>
                            <Grid container justifyContent="space-between" alignItems="center" className="acptord-card-header">
                                <Grid item><Typography variant="h6" className="acptord-font-weight-bold">Order ID: ORD123</Typography></Grid>
                                <Grid item><Typography variant="body1" className="acptord-font-weight-bold">Date: 29-09-2025</Typography></Grid>
                            </Grid>

                         
                            <Box className="acptord-details-container">
                                <Box className="acptord-detail-grid acptord-gym-details">
                                    <Typography className="acptord-detail-label">Gym Name :</Typography>
                                    <Typography className="acptord-detail-value acptord-primary">Slam</Typography>
                                    
                                    <Typography className="acptord-detail-label">Gym Contact :</Typography>
                                    <Typography className="acptord-detail-value acptord-primary">9023434554</Typography>
                                    
                                    <Typography className="acptord-detail-label">Address :</Typography>
                                    <Typography className="acptord-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                                </Box>
                                
                                <Box className="acptord-detail-grid acptord-vendor-details">
                                    <Typography className="acptord-detail-label">Vendor Name :</Typography>
                                    <Typography className="acptord-detail-value acptord-primary">FitBrand Co.</Typography>
                                    
                                    <Typography className="acptord-detail-label">Address :</Typography>
                                    <Typography className="acptord-detail-value">No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka</Typography>
                                </Box>
                            </Box>
                      
                            
                            <TableContainer component={Card} className="acptord-table-card">
                                <Table>
                                    <TableHead>
                                        <TableRow className="acptord-table-header-row">
                                            <TableCell>S.No</TableCell>
                                            <TableCell>Supplied Items</TableCell>
                                            <TableCell>Base Price</TableCell>
                                            <TableCell>Final Price</TableCell>
                                            <TableCell>Quantity</TableCell>
                                            <TableCell>Specification</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {orderItems.map((item) => (
                                            <TableRow key={item.sno} className="acptord-table-body-row">
                                                <TableCell>{item.sno}</TableCell>
                                                <TableCell>{item.item}</TableCell>
                                                <TableCell>₹{item.basePrice}</TableCell>
                                                <TableCell>₹{item.finalPrice}</TableCell>
                                                <TableCell>{item.quantity}</TableCell>
                                                <TableCell>{item.specification}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            
                            <Box className="acptord-total-container">
                                <Typography variant="h6" className="acptord-font-weight-bold">Total : ₹11,900.00</Typography>
                            </Box>
                            
                            <Box className="acptord-button-container">
                                <Button variant="outlined" className="acptord-reject-button">Reject Order</Button>
                                <Button variant="contained" className="acptord-accept-button" onClick={handleNext}>Accept Order</Button>
                            </Box>
                        </CardContent>
                    </Card>
                );
            case 1:
                return <VendorConfirmOrder 
                            onBack={handleBack} 
                            onConfirm={handleConfirmAndNext} 
                       />;
            case 2:
                return <VendorDispatchOrder 
                            onBack={handleBack} 
                            onConfirm={handleDispatchConfirm} 
                            confirmedItems={confirmedItems}
                            confirmedShipmentCost={confirmedShipmentCost}
                       />;
            case 3:
                return <DispatchOrderSuccess 
                            onBack={() => setActiveStep(2)} 
                            onNext={handleNext} 
                            confirmedItems={confirmedItems}
                            confirmedShipmentCost={confirmedShipmentCost}
                        />;
            case 4:
                return <VendorTransitOrder 
                            onBack={() => setActiveStep(2)} 
                            onNext={handleNext} 
                            confirmedItems={confirmedItems}
                            confirmedShipmentCost={confirmedShipmentCost}
                        />;
            case 5:
                return <VendorDeliveredOrder 
                            onBack={() => setActiveStep(4)} 
                            confirmedItems={confirmedItems}
                            confirmedShipmentCost={confirmedShipmentCost}
                        />;
            default:
                return null;
        }
    };

    return (
        <Box className="acptord-page-container">
            <Box className="acptord-stepper-wrapper">
                <Stepper activeStep={activeStep} alternativeLabel>
                    {steps.map((label, index) => (
                        <Step key={label}>
                            <StepLabel StepIconComponent={(props) => <ColorStepIcon {...props} icon={index + 1} />}>
                                {label}
                            </StepLabel>
                        </Step>
                    ))}
                </Stepper>
            </Box>
            {renderStepContent()}
        </Box>
    );
};

export default VendorAcceptOrder;