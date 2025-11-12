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
import VendorConfirmOrder, { SuppliedItem, VendorConfirmOrderProps } from '../VendorConfirmOrder/VendorConfirmOrder'; 
import VendorDispatchOrder from '../VendorDispatchOrder/VendorDispatchOrder';
import VendorTransitOrder from '../VendorTransitOrder/VendorTransitOrder';
import VendorDeliveredOrder from '../VendorDeliveredOrder/VendorDeliveredOrder';
import { Dayjs } from 'dayjs';

const steps = ['Post-Acceptance', 'Payment Received', 'Tracking', 'Order Delivered'];

function ColorStepIcon(props: StepIconProps) {
  const { active, completed, className } = props;
  const rootClasses = `acptord-color-step-icon-root ${active ? 'active' : ''} ${completed ? 'completed' : ''} ${className || ''}`;

  return (
    <Box className={rootClasses.trim()}>
      {completed ? <Check className="acpord-step-check-icon" /> : props.icon}
    </Box>
  );
}

const VendorAcceptOrder: React.FC = () => {
    const [activeStep, setActiveStep] = useState(0); 

    const [confirmedItems, setConfirmedItems] = useState<SuppliedItem[]>([]);
    const [confirmedShipmentCost, setConfirmedShipmentCost] = useState(0);
    const [deliveryDate, setDeliveryDate] = useState<Dayjs | null>(null);

    const handleNext = () => setActiveStep(prev => prev + 1);
    const handleBack = () => setActiveStep(prev => prev - 1);
    
    const handleReturnToStart = () => {
        console.log("Cannot go back from the first step or Order Rejected.");
    };

    const handleConfirmAndNext = (items: SuppliedItem[], shipmentCost: number) => {
        setConfirmedItems(items);
        setConfirmedShipmentCost(shipmentCost);
        handleNext();
    };

    const handleDispatchConfirm = (date: Dayjs | null) => {
        setDeliveryDate(date);
        handleNext(); 
    };

    const renderStepContent = () => {
        switch (activeStep) {
            case 0: // Post-Acceptance
                return <VendorConfirmOrder 
                            onBack={handleReturnToStart}     
                            onAccept={handleConfirmAndNext} 
                            onReject={handleReturnToStart}   
                       />;
            case 1: // Payment Received
                return <VendorDispatchOrder 
                            onBack={handleBack} 
                            onConfirm={handleDispatchConfirm} 
                            confirmedItems={confirmedItems}
                            confirmedShipmentCost={confirmedShipmentCost}
                       />;
            case 2: // Tracking
                return <VendorTransitOrder 
                            onBack={handleBack} 
                            onNext={handleNext} 
                            confirmedItems={confirmedItems}
                            confirmedShipmentCost={confirmedShipmentCost}
                            deliveryDate={deliveryDate}
                        />;
            case 3: // Order Delivered
                return <VendorDeliveredOrder 
                            onBack={handleBack} 
                            confirmedItems={confirmedItems}
                            confirmedShipmentCost={confirmedShipmentCost}
                            deliveryDate={deliveryDate}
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