import React, { useState } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Link as MuiLink } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import './OrderSuccessOperational.scss';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

interface Item {
  id: number;
  name: string;
  basePrice: number;
  finalPrice: number;
  quantity: number;
  specification: string;
  warranty: string;
}

interface OrderSuccessOperationalProps {
  onBack: () => void;
  onPay: (totalAmount: number) => void;
  selectedVendor: { name: string; address: string } | null;
  items: Item[];
}

const OrderSuccessOperational: React.FC<OrderSuccessOperationalProps> = ({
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
    if (isPaying) return;

    setIsPaying(true);
    showAlert("payed succedfully", "success");

    setTimeout(() => {
      onPay(totalBill);
    }, 2000); 
  };

  return (
    <Box className="ordsusopr-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper className="ordsusopr-card" elevation={2}>
        <Box className="ordsusopr-top-bar">
          <Box className="ordsusopr-header-left">
            <Box className="ordsusopr-title-section">
              <MuiLink component="button" onClick={onBack} className="ordsusopr-back-button">
                <ArrowBack />
              </MuiLink>
              <Typography variant="h5" className="ordsusopr-id-label">Order ID : {orderId}</Typography>
            </Box>
            <Typography variant="body1" className="ordsusopr-vendor-name">Vendor Name : {selectedVendor?.name || 'N/A'}</Typography>
            <Typography variant="body2" className="ordsusopr-vendor-address">Address : {selectedVendor?.address || 'N/A'}</Typography>
          </Box>
          <Box className="ordsusopr-header-right">
            <Typography variant="body1" className="ordsusopr-date-text">Date : {currentDate}</Typography>
          </Box>
        </Box>

        <Box className="ordsusopr-main-content">
          <Box className="ordsusopr-item-table-area">
            <Paper elevation={0} className="ordsusopr-table-paper">
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow className="ordsusopr-table-header-row">
                      <TableCell>S.No</TableCell>
                      <TableCell>Supplied Items</TableCell>
                      <TableCell align="center">Base Price</TableCell>
                      <TableCell align="center">Final Price</TableCell>
                      <TableCell align="center">Quantity</TableCell>
                      <TableCell align="center">Specification</TableCell>
                      <TableCell align="center">Warranty</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.map((item, index) => (
                      <TableRow key={item.id} className="ordsusopr-table-body-row">
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell align="center">₹{item.basePrice.toLocaleString('en-IN')}</TableCell>
                        <TableCell align="center">₹{item.finalPrice.toLocaleString('en-IN')}</TableCell>
                        <TableCell align="center">{item.quantity}</TableCell>
                        <TableCell align="center">{item.specification}</TableCell>
                        <TableCell align="center">{item.warranty}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Box>

          <Box className="ordsusopr-summary-section">
            <Paper className="ordsusopr-bill-box">
              <Box className="ordsusopr-bill-header-wrapper">
                <Typography variant="body1" className="ordsusopr-bill-header-text">Bill</Typography>
              </Box>
              <Box className="ordsusopr-bill-content-wrapper">
                <Button variant="outlined" size="small" className="ordsusopr-view-button ordsusopr-bill-action-btn">View</Button>
              </Box>
            </Paper>

            <Box className="ordsusopr-summary-details">
              <Box className="ordsusopr-summary-line">
                <Typography className="ordsusopr-summary-text">Final Price :</Typography>
                <Typography className="ordsusopr-summary-amount">₹{finalPriceTotal.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="ordsusopr-summary-line">
                <Typography className="ordsusopr-summary-text">GST +18% :</Typography>
                <Typography className="ordsusopr-summary-amount">₹{gst.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="ordsusopr-summary-line">
                <Typography className="ordsusopr-summary-text">Shipment :</Typography>
                <Typography className="ordsusopr-summary-amount">₹{shipment.toLocaleString('en-IN')}</Typography>
              </Box>
              <Box className="ordsusopr-summary-line ordsusopr-total-line">
                <Typography className="ordsusopr-total-text">Total :</Typography>
                <Typography className="ordsusopr-total-amount">₹{totalBill.toLocaleString('en-IN')}</Typography>
              </Box>
            </Box>

            <Button
              variant="contained"
              fullWidth
              className="ordsusopr-submit-btn"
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

export default OrderSuccessOperational;