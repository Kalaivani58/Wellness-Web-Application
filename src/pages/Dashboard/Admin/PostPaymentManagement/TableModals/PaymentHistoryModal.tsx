import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    Typography,
    Box,
    Avatar,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'; 
import FileDownloadIcon from '@mui/icons-material/FileDownload'; 

import './PaymentHistoryModal.scss';

interface PaymentModalCustomerDetails {
    avatarUrl?: string;
    name: string;
    memberType: string;
    branchName: string;
}

interface PaymentHistoryEntry {
    id: string;
    date: string;
    mode: string;
    amount: number;
    transactionId?: string;
    receiptUrl?: string;
}

interface PaymentHistoryModalProps {
    open: boolean;
    onClose: () => void;
    customerDetails?: PaymentModalCustomerDetails | null;
    paymentHistory?: PaymentHistoryEntry[];
}


const mockCustomer: PaymentModalCustomerDetails = {
    avatarUrl: 'https://via.placeholder.com/80',
    name: 'Nithish',
    memberType: 'Standard Member',
    branchName: 'Vadavalli',
};

const mockHistory: PaymentHistoryEntry[] = [
    { id: '1', date: '12-05-2025', mode: 'UPI', amount: 15000, transactionId: 'TXN1234567890', receiptUrl: '#' },
    { id: '2', date: '12-10-2024', mode: 'Net Banking', amount: 15000, transactionId: 'TXN0987654321', receiptUrl: '#' },
    { id: '3', date: '12-05-2024', mode: 'Cash', amount: 15000, transactionId: undefined, receiptUrl: '#' },
    { id: '4', date: '12-10-2023', mode: 'Net Banking', amount: 15000, transactionId: 'TXN0987654332', receiptUrl: '#' },
    { id: '5', date: '12-05-2023', mode: 'Cash', amount: 15000, transactionId: undefined, receiptUrl: '#' },
    { id: '6', date: '10-01-2023', mode: 'UPI', amount: 15000, transactionId: 'TXN0987654333', receiptUrl: '#' },
];

const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({
    open,
    onClose,
    customerDetails = mockCustomer, 
    paymentHistory = mockHistory,   
}) => {
    if (!customerDetails) return null;
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{ className: 'payment-history-dialog' }}
        >
            <DialogTitle className="payment-history-dialog-title">
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    className="payment-history-close-button"
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent className="payment-history-dialog-content">
                <Box className="customer-info-section">
                    <Avatar
                        src={customerDetails.avatarUrl}
                        alt={customerDetails.name}
                        className="customer-avatar"
                    />
                    <Box className="customer-text-details">
                        <Typography variant="h5" className="customer-name">
                            {customerDetails.name}
                        </Typography>
                        <Typography variant="body1" className="customer-member-type">
                            {customerDetails.memberType}
                        </Typography>
                        <Typography variant="body2" className="customer-branch">
                            Branch : {customerDetails.branchName}
                        </Typography>
                    </Box>
                </Box>

                <Box className="payment-details-green-container">

                    <Box className="payment-history-title-status-bar">
                        <Box className="payment-history-title-box">
                            <ReceiptLongIcon className="payment-history-icon" />
                            <Typography variant="h6" className="payment-history-title-text">
                                Payment History
                            </Typography>
                        </Box>
                        <Box className="payment-status-box">
                            <Typography variant="caption" className="status-label">Status</Typography>
                            <Typography variant="body2" className="status-value up-to-date">
                                Up-to-date
                            </Typography>
                        </Box>
                    </Box>


                    <TableContainer className="payment-history-table-wrapper"> 
                        <Table stickyHeader aria-label="payment history table">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Date</TableCell>
                                    
                                    <TableCell>Mode</TableCell>
                                    <TableCell>Amount</TableCell>
                                    <TableCell>Transaction ID</TableCell>
                                    <TableCell align="center">Receipt</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paymentHistory.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell>{row.date}</TableCell>
                                        
                                        <TableCell>{row.mode}</TableCell>
                                        <TableCell>₹{row.amount.toLocaleString()}</TableCell>
                                        <TableCell>{row.transactionId || '---'}</TableCell>
                                        <TableCell align="center">
                                            {row.receiptUrl && (
                                                <IconButton href={row.receiptUrl} target="_blank" size="small" className="receipt-download-button">
                                                    <FileDownloadIcon />
                                                </IconButton>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default PaymentHistoryModal;