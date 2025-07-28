import React, { useState, useRef, useEffect, useMemo } from 'react';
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
import { CalendarToday, ArrowDropDown, Delete, Close } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import FeedbackCard, { Feedback } from '../FeedbackCard/Feedbackcard'
import { apiGet } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import './FeedbackConsole.scss';
import searchGif from '../../../../../../assets/media/gif/search.gif'

interface ServiceType {
    id: number;
    name: string;
    isActive: boolean;
}

interface FeedbackConsoleProps {
    onEdit: (id: number) => void;
    feedbackData: Feedback[];
    isLoading: boolean;
    onDeleteConfirm: (id: number) => void;
    onPreview: (id: number) => void;
    branchId: number;
    onFilterChange: (filters: { serviceTypeId: number | '', createdDate: Dayjs | null, searchQuery: string }) => void;
}

const FeedbackConsole: React.FC<FeedbackConsoleProps> = ({ onEdit, feedbackData, isLoading, onDeleteConfirm, onPreview, branchId, onFilterChange }) => {
    const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
    const [selectedService, setSelectedService] = useState<number | ''>('');
    const [createdDate, setCreatedDate] = useState<Dayjs | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [feedbackIdToDelete, setFeedbackIdToDelete] = useState<number | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const activeServiceTypes = useMemo(() => serviceTypes.filter(s => s.isActive), [serviceTypes]);

    useEffect(() => {
        onFilterChange({ serviceTypeId: selectedService, createdDate: null, searchQuery: '' });
    }, [selectedService]);

    const filteredFeedbackData = useMemo(() => {
        return feedbackData.filter(item => {
            const searchMatch = searchQuery
                ? item.name.toLowerCase().includes(searchQuery.toLowerCase())
                : true;
            const dateMatch = createdDate
                ? dayjs(item.createdOn, 'DD-MM-YY / h:mm A').isSame(createdDate, 'day')
                : true;

            return searchMatch && dateMatch;
        });
    }, [feedbackData, searchQuery, createdDate]);

    useEffect(() => {
        if (branchId) {
            apiGet(API.get_service_types_api(branchId))
                .then(response => {
                    if (response.status.code === 1000 && Array.isArray(response.data)) {
                        setServiceTypes(response.data);
                    }
                });
        }
    }, [branchId]);
    useEffect(() => {
        onFilterChange({ serviceTypeId: selectedService, createdDate, searchQuery });
    }, [selectedService, createdDate, searchQuery]);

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
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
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
                    <Select
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value as number | '')}
                        displayEmpty // Add this prop
                    >
                        {/* The content of this MenuItem will be shown when the value is empty */}
                        <MenuItem value=""><em>All Services</em></MenuItem>
                        {activeServiceTypes.map(service => (
                            <MenuItem key={service.id} value={service.id}>{service.name}</MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <Box className="feedback-grid-wrapper">
                    {isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <Grid container spacing={3} className="feedback-grid" ref={scrollRef}>
                            {/* Render the client-side filtered data */}
                            {filteredFeedbackData.map((feedback) => (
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