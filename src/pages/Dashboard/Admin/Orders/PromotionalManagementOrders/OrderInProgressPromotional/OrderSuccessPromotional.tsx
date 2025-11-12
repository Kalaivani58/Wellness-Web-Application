import React, { useState } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Link as MuiLink } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import './OrderSuccessPromotional.scss';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

interface Item {
  id: number;
  name: string;
  basePrice: number;
  finalPrice: number;
  quantity: number;
  specification: string;
}

interface OrderSuccessPromotionalProps {
  onBack: () => void;
  onPay: (totalAmount: number) => void;
  selectedVendor: { name: string; address: string } | null;
  items: Item[];
}

const OrderSuccessPromotional: React.FC<OrderSuccessPromotionalProps> = ({
  onBack,
  onPay,
  selectedVendor,
  items
}) => {
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");
  
  // Add state to manage payment processing
  const [isPaying, setIsPaying] = useState(false);

  const finalPriceTotal = items.reduce((total, item) => total + (item.finalPrice * item.quantity), 0);
  const gst = finalPriceTotal * 0.18;
  const shipment = 100;
  const totalBill = finalPriceTotal + gst + shipment;

  const orderId = 'ORD123';
  const currentDate = '29-09-2025';

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handlePay = () => {
    // Prevent multiple clicks
    if (isPaying) return; 

    setIsPaying(true);
    showAlert("payed succedfully", "success");

    // Call onPay after a delay to allow the alert to be seen
    setTimeout(() => {
      onPay(totalBill);
      // No need to set isPaying(false) as component will likely unmount
    }, 2000); // 2-second delay
  };

  return (
    <Box className="order-confirmation-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper className="order-confirmation-card" elevation={2}>
        <Box className="order-confirmation-top-bar">
          <Box className="order-confirmation-header-left">
            <Box className="order-confirmation-title-section">
              <MuiLink component="button" onClick={onBack} className="order-confirmation-back-button">
                <ArrowBack />
              </MuiLink>
              <Typography variant="h5" className="order-confirmation-id-label">Order ID : {orderId}</Typography>
            </Box>
            <Typography variant="body1" className="order-confirmation-vendor-name">Vendor Name : {selectedVendor?.name || 'N/A'}</Typography>
            <Typography variant="body2" className="order-confirmation-vendor-address">Address : {selectedVendor?.address || 'N/A'}</Typography>
          </Box>
          <Box className="order-confirmation-header-right">
            <Typography variant="body1" className="order-confirmation-date-text">Date : {currentDate}</Typography>
          </Box>
        </Box>

        <Box className="order-confirmation-main-content">
          <Box className="order-confirmation-item-table-area">
            <Paper elevation={0} className="order-confirmation-table-paper">
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow className="order-confirmation-table-header-row">
                      <TableCell>S.No</TableCell>
                      <TableCell>Supplied Items</TableCell>
                      <TableCell align="center">Base Price</TableCell>
                      <TableCell align="center">Final Price</TableCell>
                      <TableCell align="center">Quantity</TableCell>
                      <TableCell align="center">Specification</TableCell>
            
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.map((item, index) => (
                      <TableRow key={item.id} className="order-confirmation-table-body-row">
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell align="center">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                        <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                        <TableCell align="center">{item.quantity}</TableCell>
                        <TableCell align="center">{item.specification}</TableCell>
                    
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Box>

          <Box className="order-confirmation-summary-section">
            <Paper className="order-confirmation-bill-box">
              <Box className="order-confirmation-bill-header-wrapper">
                <Typography variant="body1" className="order-confirmation-bill-header-text">Bill</Typography>
              </Box>
              <Box className="order-confirmation-bill-content-wrapper">
                <Button variant="outlined" size="small" className="order-confirmation-view-button order-confirmation-bill-action-btn">View</Button>
              </Box>
            </Paper>

            <Box className="order-confirmation-summary-details">
              <Box className="order-confirmation-summary-line">
                <Typography className="order-confirmation-summary-text">Final Price :</Typography>
                <Typography className="order-confirmation-summary-amount">₹{finalPriceTotal.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="order-confirmation-summary-line">
                <Typography className="order-confirmation-summary-text">GST +18% :</Typography>
                <Typography className="order-confirmation-summary-amount">₹{gst.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="order-confirmation-summary-line">
                <Typography className="order-confirmation-summary-text">Shipment :</Typography>
                <Typography className="order-confirmation-summary-amount">₹{shipment.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="order-confirmation-summary-line order-confirmation-total-line">
                <Typography className="order-confirmation-total-text">Total :</Typography>
                <Typography className="order-confirmation-total-amount">₹{totalBill.toLocaleString('en-IN')}</Typography>
              </Box>
            </Box>


            <Button
              variant="contained"
              fullWidth
              className="order-confirmation-submit-btn"
              onClick={handlePay}
              disabled={isPaying} 
            >
              {isPaying ? "Processing..." : `Confirm and Pay ₹${totalBill.toLocaleString('en-IN')}`}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default OrderSuccessPromotional;