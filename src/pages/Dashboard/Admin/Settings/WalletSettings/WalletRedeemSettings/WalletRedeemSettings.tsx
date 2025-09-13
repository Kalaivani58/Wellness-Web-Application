import React, { useState } from 'react';
import { Card, CardContent, Typography, Box, IconButton, Switch, Button, TextField } from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import './WalletRedeemSettings.scss';

const initialRedeemItems = [
    { id: 1, name: '1 Free Class Booking', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 'Unlimited', active: true },
    { id: 2, name: '1 Month Free Gym Membership', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 50, active: true },
    { id: 3, name: '₹200 Voucher', points: 100, validity: '01/05/2025 - 31/12/2025', maxQty: 100, active: false },
];

const WalletRedeemSettings = () => {
    const [redeemItems, setRedeemItems] = useState(initialRedeemItems);
    const [appRedemption, setAppRedemption] = useState(true);
    const [validityDate, setValidityDate] = useState<Dayjs | null>(null);

    const handleToggle = (id: number) => {
        setRedeemItems(redeemItems.map(item =>
            item.id === id ? { ...item, active: !item.active } : item
        ));
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Card className="wallet-redeem-settings-wrapper">
                <CardContent>
                    <Box className="wrapper-header">
                        <Typography variant="h6" component="div">
                            Wallet Redeem Settings
                        </Typography>
                    </Box>

                    <Card className="inner-card">
                        <Box className="card-header">
                            <span className="header-cell">Redeem Option</span>
                            <span className="header-cell">Points Required</span>
                            <span className="header-cell">Validity Period</span>
                            <span className="header-cell">Max Quantity</span>
                            <span className="header-cell">Active</span>
                            <span className="header-cell">Reset</span>
                        </Box>
                        <Box className="card-body add-item-form">
                            <TextField variant="outlined" size="small" placeholder="Enter Name" />
                            <TextField variant="outlined" size="small" placeholder="Enter Number" type="number" />
                          <DatePicker
                                value={validityDate}
                                onChange={(newValue) => setValidityDate(newValue)}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    size="small"
                                    placeholder="Set Validity"
                                    className="date-picker-input"
                                    InputProps={{
                                        ...params.InputProps,
                                       
                                    }}
                                />
                            )}
                            />
                            <TextField variant="outlined" size="small" placeholder="Enter Number" type="number" />
                            <Switch defaultChecked className="custom-switch" />
                            <IconButton><RefreshIcon /></IconButton>
                        </Box>
                        <Box className="card-footer">
                            <Button className="add-button" startIcon={<AddIcon />}>Add</Button>
                        </Box>
                    </Card>

                    <Card className="inner-card rules-card">
                        <Box className="card-header">
                            <Typography className="header-title">Redemption Rules</Typography>
                        </Box>
                        <Box className="card-body">
                            <Box className="config-row">
                                <Typography>Max Redemptions per Member / Month</Typography>
                                <TextField variant="outlined" size="small" type="number" defaultValue={2} className="rules-input" />
                            </Box>
                            <Box className="config-row">
                                <Typography>Allow Redemption in App Only</Typography>
                                <Switch checked={appRedemption} onChange={(e) => setAppRedemption(e.target.checked)} className="custom-switch" />
                            </Box>
                        </Box>
                    </Card>

                    <Box className="list-section-header">
                        <Typography variant="h6" component="div">
                            Redeem Items List
                        </Typography>
                    </Box>
                    <Card className="inner-card">
                        <Box className="card-header">
                            <span className="header-cell">Redeem Option</span>
                            <span className="header-cell">Points Required</span>
                            <span className="header-cell">Validity Period</span>
                            <span className="header-cell">Max Quantity</span>
                            <span className="header-cell">Active</span>
                            <span className="header-cell">Delete</span>
                        </Box>
                        <Box className="card-body table-container">
                            <table className="redeem-items-table">
                                <tbody>
                                    {redeemItems.map((item) => (
                                        <tr key={item.id}>
                                            <td><Box className="cell-content">{item.name}</Box></td>
                                            <td><Box className="cell-content">{item.points}</Box></td>
                                            <td><Box className="cell-content">{item.validity}</Box></td>
                                            <td><Box className="cell-content">{item.maxQty}</Box></td>
                                            <td>
                                                <Switch
                                                    checked={item.active}
                                                    onChange={() => handleToggle(item.id)}
                                                    className="custom-switch"
                                                />
                                            </td>
                                            <td>
                                                <IconButton size="small"><DeleteIcon /></IconButton>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </Box>
                    </Card>

                </CardContent>
            </Card>
        </LocalizationProvider>
    );
};

export default WalletRedeemSettings;