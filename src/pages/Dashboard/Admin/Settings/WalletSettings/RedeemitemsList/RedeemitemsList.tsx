import React, { useState } from 'react';
import {
    Card, CardContent, Typography, Box, IconButton, Switch, Button, TextField, Modal, Fade, Backdrop,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, FormControl, Select, MenuItem, Paper, FormHelperText
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

import CloseIcon from '@mui/icons-material/Close';

import './RedeemItemsList.scss';

export interface RedeemItem {
    id: number;
    name: string;
    redeemName: string;
    points: number;
    validity: string;
    maxQty: string | number;
    active: boolean;
}

interface AddRedeemItemPopupProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (newItem: Omit<RedeemItem, 'id' | 'active'>) => void;
}

const initialRedeemItems: RedeemItem[] = [
    { id: 1, name: 'First Class', redeemName: '1 Free Class Booking', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 1, active: true },
    { id: 2, name: 'PT Referral', redeemName: '1 Month Free Gym Membership', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 50, active: true },
    { id: 3, name: 'Attendance', redeemName: '₹200 Voucher', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 50, active: false },
];

// Error state type
interface FormErrors {
    name: boolean;
    redeemName: boolean;
    pointsRequired: boolean;
    startDate: boolean;
    endDate: boolean;
    maxQuantity: boolean;
}

const AddRedeemItemPopup: React.FC<AddRedeemItemPopupProps> = ({ isOpen, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [redeemName, setRedeemName] = useState('');
    const [pointsRequired, setPointsRequired] = useState<number | ''>('');
    const [startDate, setStartDate] = useState<Dayjs | null>(null);
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [maxQuantity, setMaxQuantity] = useState<number | ''>('');
    const [errors, setErrors] = useState<FormErrors>({
        name: false,
        redeemName: false,
        pointsRequired: false,
        startDate: false,
        endDate: false,
        maxQuantity: false,
    });

    const handleNumericChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        setter: React.Dispatch<React.SetStateAction<number | ''>>,
        fieldName: keyof FormErrors
    ) => {
        const value = e.target.value;
        if (value === '' || /^[0-9]+$/.test(value)) {
            setter(value === '' ? '' : parseInt(value, 10));
            // Clear error on change
            if (errors[fieldName]) {
                setErrors(prev => ({ ...prev, [fieldName]: false }));
            }
        }
    };

    const validateForm = () => {
        const newErrors: FormErrors = {
            name: !name,
            redeemName: !redeemName,
            pointsRequired: pointsRequired === '',
            startDate: !startDate,
            endDate: !endDate,
            maxQuantity: maxQuantity === '',
        };
        setErrors(newErrors);
        // Return true if there are no errors
        return !Object.values(newErrors).some(error => error);
    };

    const handleSave = () => {
        if (validateForm()) {
            // All fields are valid
            const formattedStartDate = (startDate as Dayjs).format('DD/MM/YYYY');
            const formattedEndDate = (endDate as Dayjs).format('DD/MM/YYYY');
            const validityPeriod = `${formattedStartDate} - ${formattedEndDate}`;

            onSave({
                name: name,
                redeemName: redeemName,
                points: pointsRequired as number,
                validity: validityPeriod,
                maxQty: maxQuantity as number,
            });
            // Reset fields
            setName('');
            setRedeemName('');
            setPointsRequired('');
            setStartDate(null);
            setEndDate(null);
            setMaxQuantity('');
            // Reset errors
            setErrors({
                name: false,
                redeemName: false,
                pointsRequired: false,
                startDate: false,
                endDate: false,
                maxQuantity: false,
            });
            onClose();
        }
        // No else block needed, errors will be displayed
    };

    return (
        <Modal
            open={isOpen}
            onClose={onClose}
            className="redeem_item-add-popup-modal"
        >
            <Box className="redeem_item-add-popup-card">
                <Box className="redeem_item-add-popup-header">
                    <Typography variant="h6" className="redeem_item-add-popup-title">
                        Redeem Items List
                    </Typography>
                    <IconButton onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Box className="redeem_item-add-popup-inner-card">
                        <TableContainer>
                            <Table className="redeem_item-add-table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Redeem Name</TableCell>
                                        <TableCell>Redeem Name</TableCell>
                                        <TableCell>Points Required</TableCell>
                                        <TableCell>Validity Period</TableCell>
                                        <TableCell>Max Quantity</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow>
                                        <TableCell>
                                            <FormControl fullWidth size="small" error={errors.name}>
                                                <Select
                                                    value={name}
                                                    onChange={(e) => {
                                                        setName(e.target.value as string);
                                                        if (errors.name) setErrors(prev => ({ ...prev, name: false }));
                                                    }}
                                                    displayEmpty
                                                    className="redeem_item-add-select"
                                                >
                                                    <MenuItem value="" disabled>Select</MenuItem>
                                                    <MenuItem value="First Class">First Class</MenuItem>
                                                    <MenuItem value="PT Referral">PT Referral</MenuItem>
                                                    <MenuItem value="Attendance">Attendance</MenuItem>
                                                </Select>
                                                {errors.name && <FormHelperText>Required</FormHelperText>}
                                            </FormControl>
                                        </TableCell>
                                        <TableCell>
                                            <FormControl fullWidth size="small" error={errors.redeemName}>
                                                <Select
                                                    value={redeemName}
                                                    onChange={(e) => {
                                                        setRedeemName(e.target.value as string);
                                                        if (errors.redeemName) setErrors(prev => ({ ...prev, redeemName: false }));
                                                    }}
                                                    displayEmpty
                                                    className="redeem_item-add-select"
                                                >
                                                    <MenuItem value="" disabled>Select</MenuItem>
                                                    <MenuItem value="1 Free Class Booking">1 Free Class Booking</MenuItem>
                                                    <MenuItem value="1 Month Free Gym Membership">1 Month Free Gym Membership</MenuItem>
                                                    <MenuItem value="₹200 Voucher">₹200 Voucher</MenuItem>
                                                </Select>
                                                {errors.redeemName && <FormHelperText>Required</FormHelperText>}
                                            </FormControl>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                type="text"
                                                value={pointsRequired}
                                                onChange={(e) => handleNumericChange(e as React.ChangeEvent<HTMLInputElement>, setPointsRequired, 'pointsRequired')}
                                                placeholder="Number"
                                                className="redeem_item-add-textfield"
                                                error={errors.pointsRequired}
                                                helperText={errors.pointsRequired ? "Required" : ""}
                                            />
                                        </TableCell>
                                        <TableCell className="redeem_item-add-validity-cell">
                                            <Box className="redeem_item-datepicker-container">
                                                <DatePicker
                                                    value={startDate}
                                                    onChange={(newValue) => {
                                                        setStartDate(newValue);
                                                        if (errors.startDate) setErrors(prev => ({ ...prev, startDate: false }));
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            size="small"
                                                            placeholder="start date"
                                                            className="redeem_item-add-textfield redeem_item-datepicker-start"
                                                            error={errors.startDate}
                                                            helperText={errors.startDate ? "Required" : ""}
                                                        />
                                                    )}
                                                />
                                                <Typography component="span" className="redeem_item-datepicker-separator">-</Typography>
                                                <DatePicker
                                                    value={endDate}
                                                    onChange={(newValue) => {
                                                        setEndDate(newValue);
                                                        if (errors.endDate) setErrors(prev => ({ ...prev, endDate: false }));
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            size="small"
                                                            placeholder="end date"
                                                            className="redeem_item-add-textfield redeem_item-datepicker-end"
                                                            error={errors.endDate}
                                                            helperText={errors.endDate ? "Required" : ""}
                                                        />
                                                    )}
                                                />
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                type="text"
                                                value={maxQuantity}
                                                onChange={(e) => handleNumericChange(e as React.ChangeEvent<HTMLInputElement>, setMaxQuantity, 'maxQuantity')}
                                                placeholder="Number"
                                                className="redeem_item-add-textfield"
                                                error={errors.maxQuantity}
                                                helperText={errors.maxQuantity ? "Required" : ""}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <Box className="redeem_item-add-popup-footer">
                            <Button variant="outlined" onClick={onClose} className="redeem_item-cancel-button">
                                Cancel
                            </Button>
                            <Button variant="contained" color="success" onClick={handleSave} className="redeem_item-save-button">
                                Save
                            </Button>
                        </Box>
                    </Box>
                </LocalizationProvider>
            </Box>
        </Modal>
    );
};

const RedeemItemsList: React.FC = () => {
    const [redeemItems, setRedeemItems] = useState<RedeemItem[]>(initialRedeemItems);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<number | null>(null);
    const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);

    const handleToggle = (id: number) => {
        setRedeemItems(prevItems =>
            prevItems.map(item =>
                item.id === id ? { ...item, active: !item.active } : item
            )
        );
    };

    const handleDeleteItem = (id: number) => {
        setItemToDelete(id);
        setDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (itemToDelete !== null) {
            setRedeemItems(prevItems => prevItems.filter(item => item.id !== itemToDelete));
        }
        setDeleteModalOpen(false);
        setItemToDelete(null);
    };

    const handleAddNewItem = (newItem: Omit<RedeemItem, 'id' | 'active'>) => {
        const newId = redeemItems.length > 0 ? Math.max(...redeemItems.map(item => item.id)) + 1 : 1;
        setRedeemItems((prevItems) => [
            ...prevItems,
            { ...newItem, id: newId, active: true },
        ]);
    };

    return (
        <>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Card className="redeem_item-list-wrapper">
                    <CardContent>
                        <Box className="redeem_item-header">
                            <Typography variant="h6">Redeem Items List</Typography>
                        </Box>
                        
                        <TableContainer component={Paper} className="redeem_item-table-container">
                            <Table>
                                <TableHead>
                                    <TableRow className="redeem_item-table-header">
                                        <TableCell>Name</TableCell>
                                        <TableCell>Redeem Name</TableCell>
                                        <TableCell>Points Required</TableCell>
                                        <TableCell>Validity Period</TableCell>
                                        <TableCell>Max Quantity per Member/Month</TableCell>
                                        <TableCell>Active</TableCell>
                                        <TableCell>Delete</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {redeemItems.map((item) => (
                                        <TableRow key={item.id} className="redeem_item-table-row">
                                            <TableCell><Box className="redeem_item-cell-content">{item.name}</Box></TableCell>
                                            <TableCell><Box className="redeem_item-cell-content">{item.redeemName}</Box></TableCell>
                                            <TableCell><Box className="redeem_item-cell-content">{item.points}</Box></TableCell>
                                            <TableCell className="redeem_item-validity-cell">
                                                <Box className="redeem_item-cell-content">{item.validity}</Box>
                                            </TableCell>
                                            <TableCell><Box className="redeem_item-cell-content">{item.maxQty}</Box></TableCell>
                                            <TableCell>
                                                <Switch
                                                    checked={item.active}
                                                    onChange={() => handleToggle(item.id)}
                                                    color="success"
                                                    classes={{
                                                        root: 'redeem_item-switch-root',
                                                        switchBase: 'redeem_item-switch-base',
                                                        thumb: 'redeem_item-switch-thumb',
                                                        track: 'redeem_item-switch-track',
                                                        checked: 'Mui-checked',
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <IconButton size="small" onClick={() => handleDeleteItem(item.id)} className="redeem_item-delete-button">
                                                    <DeleteIcon />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Box className="redeem_item-add-button-container">
                            <Button
                                variant="contained"
                                color="success"
                                startIcon={<AddIcon />}
                                onClick={() => setIsAddPopupOpen(true)}
                                className="redeem_item-add-button"
                            >
                                Add
                            </Button>
                        </Box>
                    </CardContent>
                </Card>
            </LocalizationProvider>
            
            <DeleteConfirmationModal
                open={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
            />

            <AddRedeemItemPopup
                isOpen={isAddPopupOpen}
                onClose={() => setIsAddPopupOpen(false)}
                onSave={handleAddNewItem}
            />
        </>
    );
};

const DeleteConfirmationModal: React.FC<{ open: boolean, onClose: () => void, onConfirm: () => void }> = ({ open, onClose, onConfirm }) => {
    return (
        <Modal open={open} onClose={onClose} closeAfterTransition BackdropComponent={Backdrop} BackdropProps={{ timeout: 500 }}>
            <Fade in={open}>
                <Box className="redeem_item-delete-modal-container">
                    <Card className="redeem_item-delete-modal-card">
                        <Box className="redeem_item-delete-modal-header">
                            <Typography variant="h6" className="redeem_item-delete-modal-title">Confirm Deletion</Typography>
                            <IconButton onClick={onClose}><CloseIcon /></IconButton>
                        </Box>
                        <CardContent>
                            <Typography>Are you sure you want to delete this item?</Typography>
                        </CardContent>
                        <Box className="redeem_item-delete-modal-footer">
                            <Button variant="outlined" onClick={onClose}>Cancel</Button>
                            <Button variant="contained" color="error" onClick={onConfirm}>Delete</Button>
                        </Box>
                    </Card>
                </Box>
            </Fade>
        </Modal>
    );
};

export default RedeemItemsList;