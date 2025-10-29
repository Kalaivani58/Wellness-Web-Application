import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  InputAdornment,
  Paper,
  Link as MuiLink,
  Stepper,
  Step,
  StepLabel,
  StepIconProps,
  styled,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import { Search, Check, ArrowForward, ExpandMore } from '@mui/icons-material';
import './CreateOrderOperational.scss'
import SelectProductsOperational from '../SelectProductsOperational/SelectProductsOperational';
import PriceVerificationOperational from '../PriceVerificationOperational/PriceVerificationOperational';
import PaymentScreenOperational from '../PaymentScreenOperational/PaymentScreenOperational';
import OrderSuccessOperational from '../OrderSuccessOperational/OrderSuccessOperational';
import OrderSuccessDisplayOperational from '../OrderSuccessOperational/OrderSuccessDisplay/OrderSuccessDisplayOperational';
import OrderTrackingOperational from '../OrderTrackingOperational/OrderTrackingOperational';
import OrderDeliveredOperational from '../OrderDeliveredOperational/OrderDeliveredOperational';
import AddSpecificationOperational from '../AddSpecificationOperational/AddSpecificationOperational';

interface Product {
  id: number;
  name: string;
  basePrice: number;
  finalPrice: number;
  quantity: number;
  specification: string;
  suppliedImage: string;
  // ADDED: New 'warranty' property
  warranty: 'yes' | 'no';
}

const allProducts: Product[] = [
  {
    id: 1,
    name: 'Shaker Bottle',
    basePrice: 110,
    finalPrice: 100,
    quantity: 100,
    specification: '---',
    suppliedImage: 'View',
    warranty: 'yes', // ADDED: Warranty 'yes'
  },
  {
    id: 2,
    name: 'T-Shirt',
    basePrice: 110,
    finalPrice: 100,
    quantity: 100,
    specification: 'Size Matrix (M-50, L-20, XL-30)',
    suppliedImage: 'View',
    warranty: 'no', // ADDED: Warranty 'no'
  },
  {
    id: 3,
    name: 'Protein Powder',
    basePrice: 110,
    finalPrice: 100,
    quantity: 100,
    specification: 'Unit Matrix (500g-50, 1kg-50)',
    suppliedImage: 'View',
    warranty: 'yes', // ADDED: Warranty 'yes'
  },
];

const vendors = [
  {
    id: 1,
    name: 'FitBrand Co.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438',
    address: 'No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka',
  },
  {
    id: 2,
    name: 'HealthFirst.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438',
    address: '123 Health Ave, Wellness City, Karnataka',
  },
];

const steps = [
  'Select a Vendor',
  'Select Product',
  'Add Specification',
  'Price Verification / Link Sent Received',
  'Order Confirmation',
  'Payment',
  'Tracking',
  'Order Delivered',
];

const ColorStepIconRoot = styled('div')<{
  ownerState: { active?: boolean; completed?: boolean };
}>(({ ownerState }) => ({
  backgroundColor: '#ccc',
  zIndex: 1,
  color: '#fff',
  width: 24,
  height: 24,
  display: 'flex',
  borderRadius: '50%',
  justifyContent: 'center',
  alignItems: 'center',
  ...(ownerState.active && {
    backgroundColor: '#2ead84',
    boxShadow: '0 4px 10px 0 rgba(0,0,0,.25)',
  }),
  ...(ownerState.completed && {
    backgroundColor: '#2ead84',
  }),
}));

function ColorStepIcon(props: StepIconProps) {
  const { active, completed, className, icon } = props;
  return (
    <ColorStepIconRoot ownerState={{ completed, active }} className={className}>
      {completed ? <Check className="promo-step-check-icon" /> : icon}
    </ColorStepIconRoot>
  );
}

const CreateOrderOperational: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isPaymentComplete, setIsPaymentComplete] = useState(false);
  const [finalTotalBill, setFinalTotalBill] = useState(0);
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [vendorDropdown, setVendorDropdown] = useState('');
  const [selectedVendorForOrder, setSelectedVendorForOrder] = useState<{
    name: string;
    address: string;
  } | null>(null);
  const [isOrderDelivered, setIsOrderDelivered] = useState(false);

  const handleVendorChange = (event: SelectChangeEvent) =>
    setVendorDropdown(event.target.value as string);

  const handleNext = (
    ids: number[] = [],
    vendorDetails: { name: string; address: string } | null = null
  ) => {
    if (activeStep === 0 && vendorDetails)
      setSelectedVendorForOrder(vendorDetails);

    if (activeStep === 1) {
      setSelectedProductIds(ids);
      const filteredProducts = allProducts.filter((p) => ids.includes(p.id));
      setSelectedProducts(filteredProducts);
    }

    // Mark order as delivered when reaching step 7 (Order Delivered page)
    if (activeStep === 6) {
      setIsOrderDelivered(true);
    }

    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    if (activeStep === 5 && isPaymentComplete) {
      setIsPaymentComplete(false);
    }
    if (activeStep === 7) {
      setIsOrderDelivered(false);
    }
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handlePaymentSuccess = (totalAmount: number) => {
    setFinalTotalBill(totalAmount);
    setIsPaymentComplete(true);
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Paper className="promo-container" elevation={2}>
            <Box className="promo-header">
              <TextField
                className="promo-search-input"
                variant="outlined"
                size="small"
                placeholder="Search"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
              <FormControl className="promo-vendor-select-form" size="small">
                <Select
                  value={vendorDropdown}
                  onChange={handleVendorChange}
                  displayEmpty
                  className="promo-vendor-select"
                  IconComponent={ExpandMore}
                >
                  <MenuItem value="">Service Vendor</MenuItem>
                  <MenuItem value="vendor1">Vendor 1</MenuItem>
                  <MenuItem value="vendor2">Vendor 2</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box className="promo-product-grid">
              {vendors.map((vendor) => (
                <Paper key={vendor.id} className="promo-product-card" elevation={1}>
                  <img
                    src={vendor.image}
                    alt={vendor.name}
                    className="promo-product-image"
                  />
                  <Box className="promo-product-details">
                    <Box className="promo-product-left">
                      <Typography variant="h6" className="promo-product-vendor">
                        {vendor.name}
                      </Typography>
                      <Typography variant="body2">+91-9876543210</Typography>
                      <MuiLink href="#" variant="body2" className="promo-product-mail">
                        fitbrand@xyz.com
                      </MuiLink>
                    </Box>
                    <Box className="promo-product-right">
                      <Typography
                        variant="body2"
                        className="promo-product-linked"
                      >
                        Products linked: 2
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        className="promo-select-btn"
                        onClick={() =>
                          handleNext([], { name: vendor.name, address: vendor.address })
                        }
                        endIcon={<ArrowForward />}
                      >
                        Select
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          </Paper>
        );

      case 1:
        return (
          <SelectProductsOperational
            onBack={handleBack}
            onNext={handleNext}
            selectedVendor={selectedVendorForOrder}
          />
        );

      case 2:
        return (
          <AddSpecificationOperational
            onBack={handleBack}
            onNext={handleNext}
            selectedIds={selectedProductIds}
            selectedVendor={selectedVendorForOrder}
          />
        );

      case 3:
        return (
          <PriceVerificationOperational
            onBack={handleBack}
            onNext={handleNext}
            selectedIds={selectedProductIds}
            selectedVendor={selectedVendorForOrder}
          />
        );

      case 4:
        return (
          <PaymentScreenOperational
            onBack={handleBack}
            onConfirmOrder={handleNext}
            selectedIds={selectedProductIds}
            selectedVendor={selectedVendorForOrder}
          />
        );

      case 5:
        return isPaymentComplete ? (
          <OrderSuccessDisplayOperational
            onBack={handleBack}
            onNext={handleNext}
            orderId="ORD123"
            vendorName={selectedVendorForOrder?.name || 'FitBrand Co.'}
            vendorAddress={selectedVendorForOrder?.address || 'N/A'}
            orderDate="29-09-2025"
            items={selectedProducts}
            totalBill={finalTotalBill}
          />
        ) : (
          <OrderSuccessOperational
            onBack={handleBack}
            onPay={handlePaymentSuccess}
            selectedVendor={selectedVendorForOrder}
            items={selectedProducts}
          />
        );

      case 6:
        return (
          <OrderTrackingOperational
            onBack={handleBack}
            onNext={handleNext}
            orderId="ORD123"
            vendorName={selectedVendorForOrder?.name || 'FitBrand Co.'}
            vendorAddress={selectedVendorForOrder?.address || 'N/A'}
            orderDate="29-09-2025"
            items={selectedProducts}
          />
        );

      case 7:
        return (
          <OrderDeliveredOperational
            orderId="ORD123"
            vendorName={selectedVendorForOrder?.name || 'FitBrand Co.'}
            vendorAddress={selectedVendorForOrder?.address || 'N/A'}
            orderDate="29-09-2025"
            items={selectedProducts}
            onBack={handleBack}
          />
        );

      default:
        return <Typography>All steps completed</Typography>;
    }
  };

  return (
    <Box className="promo-create-order-wrapper">
      <Box className="promo-stepper-wrapper">
        <Stepper activeStep={isOrderDelivered ? 8 : activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel StepIconComponent={ColorStepIcon}>
                <Box className="step-label-content">{label}</Box>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>
      {getStepContent(activeStep)}
    </Box>
  );
};

export default CreateOrderOperational;