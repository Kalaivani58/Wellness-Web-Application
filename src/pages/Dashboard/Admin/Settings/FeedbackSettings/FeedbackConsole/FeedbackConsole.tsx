import React, { useState, useRef } from 'react';
import {
    Box,
    Typography,
    Select,
    MenuItem,
    FormControl,
    TextField,
    InputAdornment,
    Button,
    Grid,
    Paper,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    CircularProgress,
} from '@mui/material';
import { CalendarToday, ArrowDropDown, Add as AddIcon, Delete, Close } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';
import FeedbackCard, { Feedback } from './FeedbackCard';
import './FeedbackConsole.scss';
import searchGif from '../../../../../../assets/media/gif/search.gif'

const mockFeedbackData = [
    {
        id: 1,
        name: 'Feedback Name-1',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: 'Instant Trigger',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        audience: 'All PT Clients',
        count: 100,
    },
    {
        id: 2,
        name: 'Feedback Name-2',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: '24-06-25 / 9:00 AM',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        audience: 'All PT Clients',
        count: 100,
    },
    {
        id: 3,
        name: 'Feedback Name-3',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: '24-06-25 / 9:00 AM',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        audience: 'All PT Clients',
        count: 100,
    },
    {
        id: 4,
        name: 'Feedback Name-4',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: '24-06-25 / 9:00 AM',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        audience: 'All PT Clients',
        count: 100,
    },
];

interface FeedbackConsoleProps {
    onEdit: (id: number) => void;
    feedbackData: Feedback[];
    isLoading: boolean;
    onDeleteConfirm: (id: number) => void;
    onPreview: (id: number) => void;
}

const FeedbackConsole: React.FC<FeedbackConsoleProps> = ({ onEdit, feedbackData, isLoading, onDeleteConfirm, onPreview }) => {
    const [serviceType, setServiceType] = useState('pt_session');
    const [createdDate, setCreatedDate] = useState<Dayjs | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [feedbackIdToDelete, setFeedbackIdToDelete] = useState<number | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const handleDeleteClick = (id: number) => {
        setFeedbackIdToDelete(id);
        setDeleteDialogOpen(true);
    };

    const handleCloseDeleteDialog = () => {
        setDeleteDialogOpen(false);
        setFeedbackIdToDelete(null);
    };

    const handleConfirmDelete = () => {
        if (feedbackIdToDelete !== null) {
            onDeleteConfirm(feedbackIdToDelete);
        }
        handleCloseDeleteDialog();
    };
    return (
        <>
            <Paper className="feedback-console-container" elevation={10}>
                <Box className="console-header">
                    <Typography variant="h5" className="header-title">Feedback Console</Typography>
                    <Box className="header-actions">
                        <TextField
                            size="small"
                            placeholder="Search"
                            variant="outlined"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <img src={searchGif} alt="search" className="search-icon" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                value={createdDate}
                                onChange={(newValue) => setCreatedDate(newValue)}
                                format="DD/MM/YYYY"
                                slots={{
                                    openPickerIcon: ArrowDropDown
                                }}
                                slotProps={{
                                    actionBar: {
                                        actions: ['clear'],
                                    },
                                    textField: {
                                        placeholder: "Created Date",
                                        size: 'small',
                                        className: 'date-filter',
                                        InputProps: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <CalendarToday fontSize="small" />
                                                </InputAdornment>
                                            ),
                                        }
                                    }
                                }}
                            />
                        </LocalizationProvider>
                    </Box>
                </Box>

                <FormControl size="small" className="service-type-filter">
                    <Select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
                        <MenuItem value="pt_session">PT Session</MenuItem>
                        <MenuItem value="classes">Classes</MenuItem>
                        <MenuItem value="survey">Survey</MenuItem>
                        <MenuItem value="wallet">Wallet</MenuItem>
                        <MenuItem value="campaign">Campaign</MenuItem>
                        <MenuItem value="offers">Offers</MenuItem>
                        <MenuItem value="events">Events</MenuItem>
                    </Select>
                </FormControl>

                <Box className="feedback-grid-wrapper">
                    {isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <Grid container spacing={3} className="feedback-grid" ref={scrollRef}>
                            {feedbackData.map((feedback) => (
                                <Grid item xs={12} sm={6} md={4} lg={3} key={feedback.id} className="feedback-grid-item">
                                    <FeedbackCard feedback={feedback} onEdit={onEdit} onDelete={handleDeleteClick} onPreview={onPreview} />
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Box>
            </Paper>
            <Dialog
                open={deleteDialogOpen}
                onClose={handleCloseDeleteDialog}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                PaperProps={{
                    sx: {
                        borderRadius: '0.5rem'
                    }
                }}
            >
                <DialogTitle id="alert-dialog-title">
                    {"Confirm Deletion"}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        Are you sure you want to delete this feedback card? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDeleteDialog} startIcon={<Close />} sx={{ textTransform: 'none' }}>Cancel</Button>
                    <Button onClick={handleConfirmDelete} autoFocus startIcon={<Delete />} sx={{ textTransform: 'none' }}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default FeedbackConsole;