import React, { useState } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputAdornment,
    IconButton,
    SelectChangeEvent,
    Popover,
} from '@mui/material';

import searchGif from "../../../../../../assets/media/gif/search.gif";
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import dayjs, { Dayjs } from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';

import './SurveyConsole.scss';

const surveyData = [
    {
        name: 'Survey Name-1',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: 'Instant Trigger',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        confidence: 'High',
        audience: 'All',
        count: 100,
    },
    {
        name: 'Survey Name-2',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: '24-06-25 / 9:00 AM',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        confidence: 'Medium',
        audience: 'All',
        count: 100,
    },
    {
        name: 'Survey Name-3',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: '24-06-25 / 9:00 AM',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        confidence: 'High',
        audience: 'All',
        count: 100,
    },
    {
        name: 'Survey Name-4',
        createdOn: '23-06-25 / 9:00 AM',
        schedule: 'Instant Trigger',
        activePeriod: '24-06-25 to 30-06-25',
        status: 'Active',
        confidence: 'High',
        audience: 'All',
        count: 100,
    },
     
];

const SurveyConsole = () => {
    const [surveyType, setSurveyType] = useState('PT Session');
    const [createdDate, setCreatedDate] = useState<Dayjs | null>(dayjs());
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [search, setSearch] = useState(''); 

    const handleSelectChange = (event: SelectChangeEvent<string>) => {
        setSurveyType(event.target.value);
    };
    
    const handleDateButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handlePickerClose = () => {
        setAnchorEl(null);
    };
    
    const handleDateChange = (newValue: Dayjs | null) => {
        setCreatedDate(newValue);
    };

    const handleAcceptPicker = () => {
        handlePickerClose();
    };

    const handleClearDate = () => {
        setCreatedDate(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'date-time-popover' : undefined;

    const filteredSurveys = surveyData.filter(survey =>
        survey.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Box className="survey-console-page">
            <Box className="survey-console-container">
                <Box className="header-section">
                    <Typography variant="h4" className="page-title">
                        Survey Console
                    </Typography>
                    <Box className="header-actions">
                        <TextField
                            placeholder="Search"
                            size="small"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="search-bar"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <img
                                            src={searchGif}
                                            alt="search"
                                            className="search-icon-survey"
                                        />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Button
                            variant="outlined"
                            className="date-filter-button"
                            startIcon={<CalendarTodayOutlinedIcon />}
                            onClick={handleDateButtonClick}
                            aria-describedby={id}
                        >
                            {createdDate ? createdDate.format('DD-MM-YYYY hh:mm A') : 'Created Date'}
                        </Button>
                        <Popover
                            id={id}
                            open={open}
                            anchorEl={anchorEl}
                            onClose={handlePickerClose}
                            anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'right',
                            }}
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                        >
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <StaticDateTimePicker
                                    value={createdDate}
                                    onChange={handleDateChange}
                                    onAccept={handleAcceptPicker}
                                    slotProps={{
                                        actionBar: {
                                            actions: ['clear', 'accept'],
                                            onClear: handleClearDate,
                                        },
                                    }}
                                />
                            </LocalizationProvider>
                        </Popover>
                    </Box>
                </Box>

                <FormControl className="survey-type-filter">
                    <Select
                        value={surveyType}
                        onChange={handleSelectChange}
                        className="survey-type-dropdown"
                        size="small"
                    >
                        <MenuItem value="PT Session">PT Session</MenuItem>
                        <MenuItem value="Pre Sales">Pre Sales</MenuItem>
                        <MenuItem value="Membership Renewal">Membership Renewal</MenuItem>
                        <MenuItem value="Feedback">Feedback</MenuItem>
                        <MenuItem value="Survey">Survey</MenuItem>
                        <MenuItem value="Classes">Classes</MenuItem>
                        <MenuItem value="Referral">Referral</MenuItem>
                        <MenuItem value="PT Renewal">PT Renewal</MenuItem>
                    </Select>
                </FormControl>

                <Box className="survey-cards-grid">
                    <Box className="scroll-container">
                        {filteredSurveys.map((survey, index) => (
                            <Box key={index} className="survey-card">
                                <Box className="survey-card-content">
                                    <Typography variant="h6" className="survey-name">
                                        {survey.name}
                                    </Typography>
                                    <Box className="survey-details">
                                        {Object.entries(survey).slice(1).map(([key, value]) => {
                                            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                                            return (
                                                <Box className="detail-item" key={key}>
                                                    <Typography variant="body2" className="detail-label">{label}</Typography>
                                                    <Typography variant="body2" className="detail-colon">:</Typography>
                                                    <Typography variant="body2" className="detail-value">{String(value)}</Typography>
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                </Box>
                                <Box className="survey-card-actions">
                                    <Button
                                        className="preview-button"
                                        variant="outlined"
                                        startIcon={<VisibilityOutlinedIcon />}
                                    >
                                        Preview Survey
                                    </Button>
                                    <IconButton size="small" className="delete-button">
                                        <DeleteOutlineIcon />
                                    </IconButton>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default SurveyConsole;
