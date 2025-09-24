import React, { useState } from 'react';
import {
    Card, CardContent, Typography, Box, IconButton, Switch, Button, TextField, Modal, Fade, Backdrop,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloseIcon from '@mui/icons-material/Close';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';
import './WalletRedeemSettings.scss';

const initialRedeemItems = [
    { id: 1, name: '1 Free Class Booking', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 'Unlimited', active: true },
    { id: 2, name: '1 Month Free Gym Membership', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 50, active: true },
    { id: 3, name: '₹200 Voucher', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 100, active: false },
];

interface RedeemItem {
    id: number;
    name: string;
    points: number;
    validity: string;
    maxQty: string | number;
    active: boolean;
}

const DeleteConfirmationModal: React.FC<{
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
}> = ({ open, onClose, onConfirm }) => (
    <Modal
        open={open}
        onClose={onClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{ backdrop: { timeout: 500 } }}
    >
        <Fade in={open}>
            <Box className="wr-modal-container-del-pro">
                <Card className="wr-modal-card-del-pro">
                    <Box className="wr-modal-header-del-pro">
                        <Typography variant="h6" className="wr-modal-title-del-pro">
                            Confirm Deletion
                        </Typography>
                        <IconButton onClick={onClose} size="small">
                            <CloseIcon />
                        </IconButton>
                    </Box>
                    <CardContent>
                        <Typography>
                            Are you sure you want to delete this redeem item?
                        </Typography>
                    </CardContent>
                    <Box className="wr-modal-footer-del-pro">
                        <Button
                            variant="outlined"
                            onClick={onClose}
                            className="wr-cancel-btn"
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="error"
                            className="wr-save-btn"
                            onClick={onConfirm}
                        >
                            Delete
                        </Button>
                    </Box>
                </Card>
            </Box>
        </Fade>
    </Modal>
);


const WalletRedeemSettings = () => {
    const [redeemItems, setRedeemItems] = useState<RedeemItem[]>(initialRedeemItems);
    const [appRedemption, setAppRedemption] = useState(true);

    const [newItemName, setNewItemName] = useState('');
    const [newItemPoints, setNewItemPoints] = useState<string | number>('');
    const [newItemStartDate, setNewItemStartDate] = useState<Dayjs | null>(null);
    const [newItemEndDate, setNewItemEndDate] = useState<Dayjs | null>(null);
    const [newItemMaxQty, setNewItemMaxQty] = useState<string | number>('');
    const [newItemActive, setNewItemActive] = useState(true);

    const [isAlertVisible, setIsAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemIdToDelete, setItemIdToDelete] = useState<number | null>(null);

    const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
        setAlertMessage(message);
        setAlertSeverity(severity);
        setIsAlertVisible(true);
    };

    const handleToggle = (id: number) => {
        setRedeemItems(redeemItems.map(item =>
            item.id === id ? { ...item, active: !item.active } : item
        ));
    };

    const handleDeleteItem = (id: number) => {
        setItemIdToDelete(id);
        setDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (itemIdToDelete !== null) {
            setRedeemItems(items => items.filter(item => item.id !== itemIdToDelete));
            showAlert("Redeem item deleted successfully!", "success");
            setDeleteModalOpen(false);
            setItemIdToDelete(null);
        }
    };

    const handleReset = () => {
        setNewItemName('');
        setNewItemPoints('');
        setNewItemStartDate(null);
        setNewItemEndDate(null);
        setNewItemMaxQty('');
        setNewItemActive(true);
    };

    const handleAddItem = () => {
        if (!newItemName || !newItemPoints || !newItemStartDate || !newItemEndDate || !newItemMaxQty) {
            showAlert("Please fill all the fields to add an item.", "error");
            return;
        }

        const newItem = {
            id: Date.now(),
            name: newItemName,
            points: Number(newItemPoints),
            validity: `${newItemStartDate.format('DD/MM/YYYY')} - ${newItemEndDate.format('DD/MM/YYYY')}`,
            maxQty: newItemMaxQty,
            active: newItemActive,
        };

        setRedeemItems(prevItems => [...prevItems, newItem]);
        showAlert("Redeem item added successfully!", "success");

        handleReset();
    };

    return (
        <>
            <CustomAlert
                message={alertMessage}
                severity={alertSeverity}
                isVisible={isAlertVisible}
                onClose={() => setIsAlertVisible(false)}
            />
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Card className="wr-wallet-redeem-settings-wrapper">
                    <CardContent>
                        <Box className="wr-wrapper-header">
                            <Typography variant="h6" component="div">
                                Wallet Redeem Settings
                            </Typography>
                        </Box>

                        <Card className="wr-inner-card">
                            <Box className="wr-card-header">
                                <span className="wr-header-cell">Redeem Option</span>
                                <span className="wr-header-cell">Points Required</span>
                                <span className="wr-header-cell">Validity Period</span>
                                <span className="wr-header-cell">Max Quantity</span>
                                <span className="wr-header-cell">Active</span>
                                <span className="wr-header-cell">Reset</span>
                            </Box>
                            <Box className="wr-card-body wr-add-item-form">
                                <TextField value={newItemName} onChange={(e) => setNewItemName(e.target.value)} variant="outlined" size="small" placeholder="Enter Name" />
                                <TextField value={newItemPoints} onChange={(e) => setNewItemPoints(e.target.value)} variant="outlined" size="small" placeholder="Enter Number" type="number" />
                                <Box className="wr-date-picker-container">
                                    <DatePicker
                                        value={newItemStartDate}
                                        onChange={(newValue) => setNewItemStartDate(newValue)}
                                        renderInput={(params) => (
                                            <TextField {...params} size="small" placeholder="Select Date " className="wr-date-picker-input" />
                                        )}
                                    />
                                    -
                                    <DatePicker
                                        value={newItemEndDate}
                                        onChange={(newValue) => setNewItemEndDate(newValue)}
                                        renderInput={(params) => (
                                            <TextField {...params} size="small" placeholder="Select Date " className="wr-date-picker-input" />
                                        )}
                                    />
                                </Box>
                                <TextField value={newItemMaxQty} onChange={(e) => setNewItemMaxQty(e.target.value)} variant="outlined" size="small" placeholder="Enter Number" type="number" />
                                <Switch checked={newItemActive} onChange={(e) => setNewItemActive(e.target.checked)} className="wr-custom-switch" />
                                <IconButton onClick={handleReset}><RefreshIcon /></IconButton>
                            </Box>
                            <Box className="wr-card-footer">
                                <Button className="wr-add-button" startIcon={<AddIcon />} onClick={handleAddItem}>Add</Button>
                            </Box>
                        </Card>

                        <Card className="wr-inner-card wr-rules-card">
                            <Box className="wr-card-header">
                                <Typography className="wr-header-title">Redemption Rules</Typography>
                            </Box>
                            <Box className="wr-card-body">
                                <Box className="wr-config-row">
                                    <Typography>Max Redemptions per Member / Month</Typography>
                                    <TextField variant="outlined" size="small" type="number" defaultValue={2} className="wr-rules-input" />
                                </Box>
                                <Box className="wr-config-row">
                                    <Typography>Allow Redemption in App Only</Typography>
                                    <Switch checked={appRedemption} onChange={(e) => setAppRedemption(e.target.checked)} className="wr-custom-switch" />
                                </Box>
                            </Box>
                        </Card>

                        <Box className="wr-list-section-header">
                            <Typography variant="h6" component="div">
                                Redeem Items List
                            </Typography>
                        </Box>
                        <TableContainer component={Paper} className="wr-table-container">
                            <Table className="wr-redeem-items-table">
                                <TableHead>
                                    <TableRow className="wr-table-header-row">
                                        <TableCell>Redeem Option</TableCell>
                                        <TableCell>Points Required</TableCell>
                                        <TableCell>Validity Period</TableCell>
                                        <TableCell>Max Quantity</TableCell>
                                        <TableCell>Active</TableCell>
                                        <TableCell>Delete</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {redeemItems.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell><Box className="wr-cell-content">{item.name}</Box></TableCell>
                                            <TableCell><Box className="wr-cell-content">{item.points}</Box></TableCell>
                                            <TableCell><Box className="wr-cell-content">{item.validity}</Box></TableCell>
                                            <TableCell><Box className="wr-cell-content">{item.maxQty}</Box></TableCell>
                                            <TableCell>
                                                <Switch
                                                    checked={item.active}
                                                    onChange={() => handleToggle(item.id)}
                                                    className="wr-custom-switch"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <IconButton size="small" onClick={() => handleDeleteItem(item.id)}><DeleteIcon /></IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>
            </LocalizationProvider>
            <DeleteConfirmationModal
                open={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
            />
        </>
    );
};

export default WalletRedeemSettings;