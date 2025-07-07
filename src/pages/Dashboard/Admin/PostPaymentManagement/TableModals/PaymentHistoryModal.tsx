import React, { useState, useEffect } from 'react';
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
    CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { apiGet } from '../../../../../services/ApiServices';
import * as API from '../../../../../constants/api';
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
    customerDetails: PaymentModalCustomerDetails | null;
    userId: string | null;
}

const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({
    open,
    onClose,
    customerDetails,
    userId,
}) => {
    const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryEntry[]>([]);
    const [paymentStatus, setPaymentStatus] = useState<string>('---');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && userId) {
            setLoading(true);
            const url = API.getPaymentHistoryApi(userId);
            apiGet(url).then(response => {
                if (response?.status?.code === 1000) {
                    const history = response.data.payments.map((p: any, index: number) => ({
                        id: p.transactionId || `cash-${index}`,
                        date: p.date,
                        mode: p.mode,
                        amount: parseFloat(p.amount.replace('₹', '').replace(',', '')),
                        transactionId: p.transactionId,
                        receiptUrl: p.receiptLink,
                    }));
                    setPaymentHistory(history);
                    setPaymentStatus(response.data.status || '---');
                }
            }).catch(error => {
                setPaymentHistory([]);
            }).finally(() => {
                setLoading(false);
            });
        }
    }, [open, userId]);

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
                {loading ? (
                    <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center', 
                        height: '300px' 
                    }}>
                        <CircularProgress size={60} />
                    </Box>
                ) : (
                    <>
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
                                        {paymentStatus}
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
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default PaymentHistoryModal;