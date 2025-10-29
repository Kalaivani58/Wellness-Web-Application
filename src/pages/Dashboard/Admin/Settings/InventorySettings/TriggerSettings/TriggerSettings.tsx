import React, { useState } from 'react';
import {
    Box,
    Typography,
    RadioGroup,
    FormControlLabel,
    Radio,
    Select,
    MenuItem,
    TextField,
    Button,
    Divider,
    FormControl,
    Paper,
    SelectChangeEvent,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import './TriggerSettings.scss';

const TriggerSettings: React.FC = () => {
    const [triggerType, setTriggerType] = useState('automatic');
    const [frequency, setFrequency] = useState('1m');
    const [status, setStatus] = useState('active');
    const [vendorName, setVendorName] = useState('All'); 
    const [description, setDescription] = useState('Adjust the price based on Vendor Contract');

    const handleVendorChange = (event: SelectChangeEvent) => {
        setVendorName(event.target.value as string);
    };

    return (
        <Paper className="trigger-outer-card">
            <Box className="trigger-inner-container">

                <Box className="trigger-column">
                    <Box className="trigger-card">
                        <Box className="trigger-card__header">
                            <Typography className="trigger-card__title"> Price Update Trigger</Typography>
                        </Box>
                        <Box className="trigger-card__content">
                            <Box className="trigger-card__row">
                                <Typography className="trigger-card__label">Trigger Type</Typography>
                                <Box className="trigger-card__control">
                                    <RadioGroup row value={triggerType} onChange={(e) => setTriggerType(e.target.value)}>
                                        <FormControlLabel value="manual" control={<Radio />} label="Manual Trigger" />
                                        <FormControlLabel value="automatic" control={<Radio />} label="Automatic Trigger" />
                                    </RadioGroup>
                                </Box>
                            </Box>
                            <Divider className="trigger-card__divider" />
                            <Box className="trigger-card__row">
                                <Typography className="trigger-card__label">Frequency</Typography>
                                <Box className="trigger-card__control">
                                    <FormControl size="small" variant="outlined">
                                        <Select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="trigger-card__select">
                                            <MenuItem value="1m">1 month</MenuItem>
                                            <MenuItem value="2m">2 months</MenuItem>
                                            <MenuItem value="3m">3 months</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                            </Box>
                            <Divider className="trigger-card__divider" />
                            <Box className="trigger-card__row">
                                <Typography className="trigger-card__label">Status</Typography>
                                <Box className="trigger-card__control">
                                    <RadioGroup row value={status} onChange={(e) => setStatus(e.target.value)}>
                                        <FormControlLabel value="active" control={<Radio />} label="Active" />
                                        <FormControlLabel value="inactive" control={<Radio />} label="Inactive" />
                                    </RadioGroup>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
                <Box className="trigger-column">
                    <Box className="trigger-card">
                        <Box className="trigger-card__header">
                            <Typography className="trigger-card__title">Price Update Trigger</Typography>
                        </Box>
                        <Box className="trigger-card__content trigger-card__content--right">
                            <Box className="trigger-card__row">
                                <Typography className="trigger-card__label">Vendor Name</Typography>
                                <Box className="trigger-card__control">
                                     <FormControl size="small" variant="outlined">
                                        <Select value={vendorName} onChange={handleVendorChange} className="trigger-card__select">
                                            <MenuItem value="All">All</MenuItem>
                                            <MenuItem value="Vendor A">Vendor A</MenuItem>
                                            <MenuItem value="Vendor B">Vendor B</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                            </Box>
                            <Divider className="trigger-card__divider" />
                            <Box className="trigger-card__row trigger-card__row--details">
                                <Typography className="trigger-card__label">Description</Typography>
                                <Box className="trigger-card__control--textfield">
                                    <TextField
                                        size="small"
                                        variant="outlined"
                                        fullWidth
                                        multiline
                                        rows={3}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    />
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>

            <Box className="trigger-footer">
                <Button
                    variant="contained"
                    className="trigger-footer__button"
                    endIcon={<SendIcon />}
                >
                    Send Trigger
                </Button>
            </Box>
        </Paper>
    );
};

export default TriggerSettings;