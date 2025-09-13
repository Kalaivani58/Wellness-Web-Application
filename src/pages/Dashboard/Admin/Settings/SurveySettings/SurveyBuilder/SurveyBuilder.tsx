import React, { useState } from 'react';
import {
    Box,
    Button,
    Card,
    FormControl,
    IconButton,
    MenuItem,
    Select,
    TextField,
    Typography,
    SelectChangeEvent,
    List,
    ListItem,
    Popover,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Radio,
} from '@mui/material';

import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CachedOutlinedIcon from '@mui/icons-material/CachedOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import SendIcon from '@mui/icons-material/Send';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import dayjs, { Dayjs } from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';


import './SurveyBuilder.scss';

const DragHandleIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" >
        <circle cx="8" cy="9" r="1.5" fill="#424242"/>
        <circle cx="12" cy="9" r="1.5" fill="#424242"/>
        <circle cx="16" cy="9" r="1.5" fill="#424242"/>
        <circle cx="8" cy="15" r="1.5" fill="#424242"/>
        <circle cx="12" cy="15" r="1.5" fill="#424242"/>
        <circle cx="16" cy="15" r="1.5" fill="#424242"/>
    </svg>
);

const initialQuestions = [
    { id: 'Q1', text: 'How interested are you in participating in this upcoming event?' },
    { id: 'Q2', text: 'Which day/time slot would you prefer for this event?' },
    { id: 'Q3', text: 'What activity/theme would excite you the most?' },
    { id: 'Q4', text: 'How likely are you to bring a friend or recommend this event?' },
    { id: 'Q5', text: 'What factors would make you more likely to attend?' },
];

const SurveyBuilder = () => {
    const [category, setCategory] = useState('');
    const [recipient, setRecipient] = useState('');
    const [questionsLimit, setQuestionsLimit] = useState(10);
    const [trigger, setTrigger] = useState('');
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [surveyQuestions, setSurveyQuestions] = useState(initialQuestions);
    const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);


    const handleCategoryChange = (event: SelectChangeEvent) => {
        setCategory(event.target.value as string);
    };

    const handleRecipientChange = (event: SelectChangeEvent) => {
        setRecipient(event.target.value as string);
    };

    const handleQuestionsLimitChange = (event: SelectChangeEvent) => {
        setQuestionsLimit(Number(event.target.value));
    };

    const handleDateButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handlePickerClose = () => {
        setAnchorEl(null);
    };

    const handleDateChange = (newValue: Dayjs | null) => {
        setEndDate(newValue);
    };

    const handleAcceptPicker = () => {
        handlePickerClose();
    };

    const handleClearDate = () => {
        setEndDate(null);
    };

    const handleQuestionChange = (id: string, newText: string) => {
        setSurveyQuestions(currentQuestions =>
            currentQuestions.map(q =>
                q.id === id ? { ...q, text: newText } : q
            )
        );
    };


    const open = Boolean(anchorEl);
    const id = open ? 'date-time-popover' : undefined;

    return (
        <Box className="survey-builder-page">
            <Card className="survey-builder-wrapper-card">
                <Typography variant="h4" component="h1" className="main-title">
                    Survey Builder
                </Typography>

                <Box className="layout-container">
                    <Box className="layout-item item-md-4">
                        <Card className="inner-card builder-card">
                            <FormControl fullWidth className="green-select">
                                <Select
                                    value={category}
                                    onChange={handleCategoryChange}
                                    displayEmpty
                                    renderValue={(selected) => {
                                        if (!selected) {
                                            return <span style={{ opacity: 0.9 }}>Category</span>;
                                        }
                                        return selected;
                                    }}
                                >
                                    <MenuItem value="Customer">Customer</MenuItem>
                                    <MenuItem value="Employee">Employee</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl fullWidth className="green-select">
                                <Select
                                    value={recipient}
                                    onChange={handleRecipientChange}
                                    displayEmpty
                                    renderValue={(selected) => {
                                        if (!selected) {
                                            return <span style={{ opacity: 0.9 }}>Who Should receive this Survey</span>;
                                        }
                                        return selected;
                                    }}
                                >
                                    <MenuItem value="All Members">All Members</MenuItem>
                                    <MenuItem value="Membership">Membership</MenuItem>
                                    <MenuItem value="PT Session">PT Session</MenuItem>
                                    <MenuItem value="Class">Class</MenuItem>
                                    <MenuItem value="Engagement Session">Engagement Session</MenuItem>
                                </Select>
                            </FormControl>
                            <TextField id="survey-purpose" label="Survey Purpose" multiline rows={3} fullWidth variant="outlined" />
                            <Box className="questions-limit-control">
                                <Typography>Questions Limit</Typography>
                                <FormControl size="small">
                                    <Select
                                        value={questionsLimit}
                                        onChange={handleQuestionsLimitChange}
                                    >
                                        {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                                            <MenuItem key={num} value={num}>{num}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Box>
                            <Button variant="contained" className="generate-button" startIcon={<AutoAwesomeIcon />}>Generate Questions</Button>
                        </Card>
                    </Box>

                    <Box className="layout-item item-md-8">
                        <Card className="inner-card questions-card">
                            <Box className="card-header">
                                <Typography>Survey Name (Auto Generate)</Typography>
                                <Button variant="contained" className="header-button">Edit / Recreate</Button>
                            </Box>
                            <List className="questions-list">
                                {surveyQuestions.map((q) => {
                                    const isCurrentlyEditing = editingQuestionId === q.id;
                                    return (
                                        <ListItem key={q.id} disablePadding className="question-item">
                                            <IconButton size="small" className="drag-handle"><DragHandleIcon /></IconButton>
                                            <Typography className="question-id">{q.id}</Typography>
                                            {isCurrentlyEditing ? (
                                                <TextField
                                                    value={q.text}
                                                    onChange={(e) => handleQuestionChange(q.id, e.target.value)}
                                                    variant="standard"
                                                    fullWidth
                                                    autoFocus
                                                    className="question-text-field"
                                                />
                                            ) : (
                                                <Typography className="question-text">{q.text}</Typography>
                                            )}
                                            <Box className="question-actions">
                                                {isCurrentlyEditing ? (
                                                    <IconButton size="small" onClick={() => setEditingQuestionId(null)}>
                                                        <CheckIcon fontSize="small" />
                                                    </IconButton>
                                                ) : (
                                                    <>
                                                        <IconButton size="small" onClick={() => setEditingQuestionId(q.id)}>
                                                            <EditOutlinedIcon fontSize="small" />
                                                        </IconButton>
                                                        <IconButton size="small">
                                                            <CachedOutlinedIcon fontSize="small" />
                                                        </IconButton>
                                                    </>
                                                )}
                                            </Box>
                                        </ListItem>
                                    );
                                })}
                            </List>
                        </Card>
                    </Box>

                    <Box className="layout-item item-md-6">
                        <Card className="inner-card confidence-card">
                            <Box className="card-header"><Typography>Confidence Level Settings</Typography></Box>
                            <Box className="survey-builder-card-content ">
                                <Box className="setting-row">
                                    <Typography>Max Score for this survey</Typography>
                                    <Box className="score-display">
                                        <TextField
                                            size="small"
                                            defaultValue="10"
                                            type="number"
                                            variant="outlined"
                                            className="score-input"
                                        />
                                    </Box>
                                </Box>
                                <Box className="setting-row range-row">
                                    <Typography>High Confidence Range</Typography>
                                    <Box className="range-inputs">
                                        <Typography>From</Typography>
                                        <TextField size="small" defaultValue="7" type="number" variant="outlined" />
                                        <Typography>To</Typography>
                                        <TextField size="small" defaultValue="10" type="number" variant="outlined" />
                                    </Box>
                                </Box>
                                <Box className="setting-row range-row">
                                    <Typography>Medium Confidence Range</Typography>
                                    <Box className="range-inputs">
                                        <Typography>From</Typography>
                                        <TextField size="small" defaultValue="4" type="number" variant="outlined" />
                                        <Typography>To</Typography>
                                        <TextField size="small" defaultValue="6" type="number" variant="outlined" />
                                    </Box>
                                </Box>
                                <Box className="setting-row range-row">
                                    <Typography>Low Confidence Range</Typography>
                                    <Box className="range-inputs">
                                        <Typography>From</Typography>
                                        <TextField size="small" defaultValue="0" type="number" variant="outlined" />
                                        <Typography>To</Typography>
                                        <TextField size="small" defaultValue="3" type="number" variant="outlined" />
                                    </Box>
                                </Box>
                            </Box>
                        </Card>
                    </Box>

                    <Box className="layout-item item-md-6">
                        <Card className="inner-card trigger-card">
                            <Box className="card-header"><Typography>Trigger Configuration</Typography></Box>
                            <Box className="survey-builder-card-content ">
                                <FormControl fullWidth variant="outlined" className="trigger-select-form">
                                    <Select
                                        value={trigger}
                                        onChange={(e) => { setTrigger(e.target.value) }}
                                        displayEmpty
                                    >
                                        <MenuItem value="" disabled>
                                            When Survey should be Triggered
                                        </MenuItem>
                                       <MenuItem value="All Members">All Members</MenuItem>
                                    <MenuItem value="Membership">Membership</MenuItem>
                                    <MenuItem value="PT Session">PT Session</MenuItem>
                                    <MenuItem value="Class">Class</MenuItem>
                                    <MenuItem value="Engagement Session">Engagement Session</MenuItem>
                                    </Select>
                                </FormControl>
                                <Box className="date-row">
                                    <Typography>End Date</Typography>
                                    <Button
                                        variant="outlined"
                                        className="date-button"
                                        startIcon={<CalendarTodayOutlinedIcon />}
                                        onClick={handleDateButtonClick}
                                        aria-describedby={id}
                                    >
                                        {endDate ? endDate.format('DD-MM-YYYY hh:mm A') : 'Set Date/Time'}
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
                                        PaperProps={{
                                            className: 'date-time-popover-paper'
                                        }}
                                    >
                                        <Box className="popover-content-wrapper">
                                            <Box className="popover-sidebar">
                                                <List className="sidebar-list">
                                                    <ListItem disablePadding>
                                                        <ListItemButton
                                                            onClick={() => {
                                                                setEndDate(dayjs());
                                                                handlePickerClose();
                                                            }}
                                                        >
                                                            <ListItemIcon className="sidebar-list-icon">
                                                                <Radio edge="start" checked={false} />
                                                            </ListItemIcon>
                                                            <ListItemText primary="Now" />
                                                        </ListItemButton>
                                                    </ListItem>
                                                    <ListItem disablePadding>
                                                        <ListItemButton
                                                            selected={true}
                                                            className="schedule-button"
                                                        >
                                                            <ListItemIcon className="sidebar-list-icon">
                                                                <Radio
                                                                    edge="start"
                                                                    checked={true}
                                                                    className="schedule-radio"
                                                                />
                                                            </ListItemIcon>
                                                            <ListItemText
                                                                primary="Schedule"
                                                                className="schedule-text"
                                                            />
                                                        </ListItemButton>
                                                    </ListItem>
                                                </List>
                                            </Box>
                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                <StaticDateTimePicker
                                                    value={endDate}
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
                                        </Box>
                                    </Popover>
                                </Box>
                            </Box>
                        </Card>
                    </Box>
                </Box>

                <Box className="send-button-container">
                    <Button variant="contained" className="send-button" endIcon={<SendIcon />}>Send</Button>
                </Box>
            </Card>
        </Box>
    );
};

export default SurveyBuilder;