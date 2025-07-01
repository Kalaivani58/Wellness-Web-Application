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
    Fab,
    Tooltip,
} from '@mui/material';
import { CalendarToday, ArrowDropDown, Add as AddIcon } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';
import FeedbackCard from './FeedbackCard';
import './FeedbackConsole.scss';
import searchGif from '../../../../../../assets/media/gif/search.gif'

interface FeedbackConsoleProps {
    onBuildClick: () => void;
}
// Mock data for the feedback cards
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
    {
        id: 5,
        name: 'Feedback Name-5',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: '24-06-25 / 9:00 AM',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        audience: 'All PT Clients',
        count: 100,
    },
    {
        id: 6,
        name: 'Feedback Name-6',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: '24-06-25 / 9:00 AM',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        audience: 'All PT Clients',
        count: 100,
    },
];

const FeedbackConsole: React.FC<FeedbackConsoleProps> = ({ onBuildClick }) => {
    const [serviceType, setServiceType] = useState('pt_session');
    const [createdDate, setCreatedDate] = useState<Dayjs | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    // const scroll = (direction: "left" | "right") => {
    //     if (scrollRef.current) {
    //         const scrollAmount = direction === "left" ? -400 : 400;
    //         scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    //     }
    // };
    return (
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
                <Grid container spacing={3} className="feedback-grid" ref={scrollRef}>
                    {mockFeedbackData.map((feedback) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={feedback.id} className="feedback-grid-item">
                            <FeedbackCard feedback={feedback} />
                        </Grid>
                    ))}
                </Grid>
            </Box>
            <Tooltip title="Build Feedback" placement="top">
                <Fab color="primary" aria-label="add" className="build-feedback-fab" onClick={onBuildClick}>
                    <AddIcon />
                </Fab>
            </Tooltip>
        </Paper>
    );
};

export default FeedbackConsole;