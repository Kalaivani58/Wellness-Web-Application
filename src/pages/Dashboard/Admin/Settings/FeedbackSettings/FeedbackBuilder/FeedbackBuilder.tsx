import React, { useEffect, useState, forwardRef, useRef } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Select,
    MenuItem,
    TextField,
    Button,
    IconButton,
    Chip,
    SelectChangeEvent,
    Popover
} from '@mui/material';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';
import { Edit, Autorenew, CalendarToday, NoteAdd, Send, AutoAwesome, DragIndicator, Event, Add as AddIcon, Close as CloseIcon, Check } from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import dayjs, { Dayjs } from 'dayjs';
import { apiPost } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import './FeedbackBuilder.scss';


const typeOptionsMap: { [key: string]: string[] } = {
    pt_session: [
        'All',
        'Transformation',
        'Fat Loss / Weight Management',
        'Muscle Building',
        'Athletic Performance Training',
    ],
    classes: ['All', 'Zumba', 'Dance Fitness', 'Aerobics'],
    survey: [],
    wallet: ['Wallet'],
    campaign: [],
    offers: ['All', 'Miscellaneous', '3 Months', '6 Months', '12 Months'],
    events: [
        'All',
        'Pongal',
        'New Year',
        'Yoga Day',
        'Slam Day',
        'Fitness Challenge',
    ],
};
const whoOptionsMap: { [key: string]: string[] } = {
    pt_session: [
        'All PT Clients',
        'PT Trial Users',
        'Inactive PT Clients',
        'First-Time PT Users',
        'PT Clients With Feedback Submitted',
        'PT Package Nearing Expiry',
        'Switched Trainers Midway',
    ],
    classes: [
        'All Class-Bookers',
        'Attended Same Class Multiple Times',
        'Cross-Module Bookers (e.g., Yoga + Zumba)',
        'Weekend-Only Bookers',
        'First-Time Class Bookers',
        'Frequent No-Shows',
        'Class Pass Expired',
    ],
    wallet: [
        'All Wallet Users',
        'Wallet Linked But Never Used',
        'Wallet Refund Requested',
        'Failed Transactions',
        'Wallet Balance < ₹100',
    ],
    offers: [
        'All Members',
        'New Members',
        'Inactive Members',
        'Membership Expiring Soon',
        'Long-Term Members',
        'Members With No Check-ins in Last 30 Days',
        'Referral-Based Members',
    ],
    survey: [],
    campaign: [],
    events: [],
};

const mockQuestions = [
    { id: 1, text: 'How would you rate the cleanliness of the gym facility?', category: 'Service' },
    { id: 2, text: 'How satisfied are you with the equipment availability and condition?', category: 'Employee' },
    { id: 3, text: 'How do you rate the trainer’s professionalism and support?', category: 'Service' },
    { id: 4, text: 'How would you rate the overall ambiance and environment of the gym?', category: 'Sentiment' },
    { id: 5, text: 'How likely are you to recommend this gym to a friend or colleague?', category: 'Employee' },
    { id: 6, text: 'How would you rate the cleanliness of the gym facility?', category: 'Service' },
    { id: 7, text: 'How satisfied are you with the equipment availability and condition?', category: 'Employee' },
    { id: 8, text: 'How do you rate the trainer’s professionalism and support?', category: 'Service' },
    { id: 9, text: 'How would you rate the overall ambiance and environment of the gym?', category: 'Sentiment' },
    { id: 10, text: 'How likely are you to recommend this gym to a friend or colleague?', category: 'Employee' },
];

interface FeedbackBuilderProps {
    feedbackId: number | null;
    onEditComplete: () => void;
    branchId: number;
    onCreate: () => void;
}

const FeedbackBuilder = forwardRef<HTMLDivElement, FeedbackBuilderProps>(
    ({ feedbackId, onEditComplete, branchId, onCreate }, ref) => {
        const [isAlertVisible, setIsAlertVisible] = useState(false);
        const [alertMessage, setAlertMessage] = useState("");
        const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");
        const [isExpanded, setIsExpanded] = useState(false);
        const [questions, setQuestions] = useState(mockQuestions);
        const [service, setService] = useState('pt_session');
        const [type, setType] = useState('All');
        const [currentTypes, setCurrentTypes] = useState<string[]>(typeOptionsMap.pt_session);
        const [serviceCount, setServiceCount] = useState(5);
        const [whoValue, setWhoValue] = useState('');
        const [currentWhoOptions, setCurrentWhoOptions] = useState<string[]>(whoOptionsMap.pt_session);
        const [whenValue, setWhenValue] = useState('');
        const [scheduleDate, setScheduleDate] = useState<Dayjs | null>(null);
        const [startDate, setStartDate] = useState<Dayjs | null>(null);
        const [endDate, setEndDate] = useState<Dayjs | null>(null);
        const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
        const [activePicker, setActivePicker] = useState<'start' | 'end' | 'schedule' | null>(null);
        const whenDropdownRef = React.useRef<HTMLDivElement>(null);
        const employeeCount = 7 - serviceCount;
        const sentimentCount = 3;
        useEffect(() => {
            if (feedbackId !== null) {
                console.log(`Editing feedback ID: ${feedbackId}`);
                setIsExpanded(true);
            }
        }, [feedbackId]);

        const handleToggleExpand = () => {
            const newExpandedState = !isExpanded;
            setIsExpanded(newExpandedState);
            if (newExpandedState === true || newExpandedState === false) {
                onEditComplete();
            }
        };

        const handleSubmit = () => {
            if (feedbackId) {
                console.log("Updating existing feedback...");
                // TODO: Implement update logic
                setIsExpanded(false);
                onEditComplete();
            } else {
                const payload = {
                    branchId,
                    feedbackName,
                    service,
                    type,
                    purpose: feedbackPurpose,
                    questions: questions.map(q => ({ text: q.text, category: q.category })),
                    triggerConfig: {
                        who: whoValue,
                        when: whenValue,
                        scheduleDateTime: scheduleDate ? scheduleDate.toISOString() : null,
                    },
                    lifespan: {
                        startDateTime: startDate ? startDate.toISOString() : null,
                        endDateTime: endDate ? endDate.toISOString() : null,
                    },
                    serviceQuestionCount: serviceCount,
                    employeeQuestionCount: employeeCount,
                };

                apiPost(API.CREATE_FEEDBACK_FORM_API, payload)
                    .then(response => {
                        if (response.status.code === 1000) {
                            showAlert('Feedback created successfully!', 'success');
                            onCreate(); // This will call fetchFeedbacks in the parent
                            setIsExpanded(false);
                            onEditComplete();
                        } else {
                            showAlert(response.status.message || 'Failed to create feedback.', 'error');
                        }
                    })
                    .catch(error => {
                        showAlert(error.message || 'An error occurred while creating feedback.', 'error');
                    });
            }
        };

        const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
            setAlertMessage(message);
            setAlertSeverity(severity);
            setIsAlertVisible(true);
        };

        const handleOpenPicker = (event: React.MouseEvent<HTMLButtonElement>, picker: 'start' | 'end' | 'schedule') => {
            setPopoverAnchor(event.currentTarget);
            setActivePicker(picker);
        };

        const handleClosePopover = () => {
            setPopoverAnchor(null);
            setActivePicker(null);
        };
        const handleClearDate = () => {
            if (activePicker === 'start') {
                setStartDate(null);
            } else if (activePicker === 'end') {
                setEndDate(null);
            } else if (activePicker === 'schedule') {
                setScheduleDate(null);
            }
        };

        const handleAcceptPicker = () => {
            if (activePicker === 'schedule' && scheduleDate) {
                showAlert(`Success! Scheduled on ${scheduleDate.format('DD/MM/YY h:mm A')}.`, "success");
            }
            handleClosePopover();
        };

        const handleDateChange = (newValue: Dayjs | null) => {
            if (activePicker === 'start') {
                setStartDate(newValue);
            } else if (activePicker === 'end') {
                setEndDate(newValue);
            } else if (activePicker === 'schedule') {
                setScheduleDate(newValue);
            }
        };
        const handleWhenChange = (event: SelectChangeEvent<string>) => {
            setWhenValue(event.target.value);
        };

        const handleScheduleClick = () => {
            if (whenDropdownRef.current) {
                setPopoverAnchor(whenDropdownRef.current);
                setActivePicker('schedule');
            }
        };

        const handleServiceChange = (event: any) => {
            const newService = event.target.value;
            setService(newService);

            const newTypes = typeOptionsMap[newService] || [];
            setCurrentTypes(newTypes);
            if (newTypes.length > 0) {
                setType(newTypes[0]);
            } else {
                setType('');
            }
            const newWhoOptions = whoOptionsMap[newService] || [];
            setCurrentWhoOptions(newWhoOptions);
            setWhoValue('');
        };

        const handleServiceCountChange = (event: any) => {
            setServiceCount(event.target.value);
        };

        const onDragEnd = (result: DropResult) => {
            const { source, destination } = result;
            if (!destination) return;

            const items = Array.from(questions);
            const [reorderedItem] = items.splice(source.index, 1);
            items.splice(destination.index, 0, reorderedItem);

            setQuestions(items);
        };

        return (
            <Paper className="feedback-builder-container" elevation={10} ref={ref}>
                <CustomAlert
                    message={alertMessage}
                    severity={alertSeverity}
                    isVisible={isAlertVisible}
                    onClose={() => setIsAlertVisible(false)}
                />
                <Box className="builder-header">
                    <Typography variant="h5" className="builder-title">
                        {feedbackId !== null ? 'Feedback Editor' : 'Feedback Builder'} – Service, Employee & Sentiment
                    </Typography>
                    <IconButton onClick={handleToggleExpand} className="expand-icon">
                        {isExpanded ? <CloseIcon /> : <AddIcon />}
                    </IconButton>
                </Box>
                {isExpanded && (
                    <>
                        <Grid container spacing={3}>
                            {/* === TOP ROW === */}
                            {/* Left Panel */}
                            <Grid item xs={12} md={4} className="left-controls-section">
                                <Select value={service} onChange={handleServiceChange} fullWidth className="control-item green-select">
                                    <MenuItem value="pt_session">PT Session</MenuItem>
                                    <MenuItem value="classes">Classes</MenuItem>
                                    <MenuItem value="survey">Survey</MenuItem>
                                    <MenuItem value="wallet">Wallet</MenuItem>
                                    <MenuItem value="campaign">Campaign</MenuItem>
                                    <MenuItem value="offers">Offers</MenuItem>
                                    <MenuItem value="events">Events</MenuItem>
                                </Select>
                                <Select
                                    value={type || ''}
                                    onChange={(e) => setType(e.target.value)}
                                    fullWidth
                                    className="control-item green-select"
                                    disabled={currentTypes.length === 0}
                                    displayEmpty
                                >
                                    {currentTypes.length > 0 ? (
                                        currentTypes.map((typeName) => (
                                            <MenuItem key={typeName} value={typeName}>{typeName}</MenuItem>
                                        ))
                                    ) : (
                                        <MenuItem value="" disabled>Type</MenuItem>
                                    )}
                                </Select>
                                <TextField
                                    label="Feedback Purpose"
                                    fullWidth
                                    multiline
                                    rows={2}
                                    className="control-item purpose-field"
                                    value={feedbackPurpose}
                                    onChange={(e) => setFeedbackPurpose(e.target.value)}
                                />
                                <Box className="question-counts control-item">
                                    <Typography>Service Questions</Typography>
                                    <Select
                                        value={serviceCount}
                                        onChange={handleServiceCountChange}
                                        size="small"
                                        className="count-display"
                                        variant="outlined"
                                    >
                                        {[1, 2, 3, 4, 5].map(num => (
                                            <MenuItem key={num} value={num}>{num}</MenuItem>
                                        ))}
                                    </Select>
                                </Box>

                                <Box className="question-counts control-item">
                                    <Typography>Employee Questions</Typography>
                                    <Box className="count-display static">
                                        <Typography>{employeeCount}</Typography>
                                    </Box>
                                </Box>

                                <Box className="question-counts control-item">
                                    <Typography>Sentiment Questions (Fixed)</Typography>
                                    <Box className="count-display static">
                                        <Typography>{sentimentCount}</Typography>
                                    </Box>
                                </Box>
                                <Button variant="contained" className="generate-btn control-item" startIcon={<AutoAwesome />}>
                                    Generate Questions
                                </Button>
                            </Grid>

                            <Grid item xs={12} md={8}>
                                <Box className="questions-container">
                                    <Box className="questions-header">
                                        <TextField
                                            variant="outlined"
                                            placeholder="Feedback Name"
                                            size="small"
                                            className="q-name-input"
                                            value={feedbackName}
                                            onChange={(e) => setFeedbackName(e.target.value)}
                                            InputProps={{
                                                className: "q-name-input-props"
                                            }}
                                            sx={{
                                                fontWeight: '600'
                                            }}
                                        />
                                        <Typography className="q-actions">Edit / Recreate</Typography>
                                        <Typography className="q-category">Category</Typography>
                                    </Box>
                                    <DragDropContext onDragEnd={onDragEnd}>
                                        <Droppable droppableId="questions">
                                            {(provided) => (
                                                <Box className="questions-list" {...provided.droppableProps} ref={provided.innerRef}>
                                                    {questions.map((q, index) => (
                                                        <Draggable key={q.id} draggableId={q.id.toString()} index={index}>
                                                            {(provided) => (
                                                                <Box
                                                                    className="question-row"
                                                                    ref={provided.innerRef}
                                                                    {...provided.draggableProps}
                                                                    {...provided.dragHandleProps}
                                                                >
                                                                    <DragIndicator className="q-drag-handle" />
                                                                    <Typography className="q-name">Q{index + 1}: {q.text}</Typography>
                                                                    <Box className="q-actions">
                                                                        <IconButton size="small"><Edit fontSize="inherit" /></IconButton>
                                                                        <IconButton size="small"><Autorenew fontSize="inherit" /></IconButton>
                                                                    </Box>
                                                                    <Box className="q-category">
                                                                        <Chip label={q.category} size="small" className="category-chip" />
                                                                    </Box>
                                                                </Box>
                                                            )}
                                                        </Draggable>
                                                    ))}
                                                    {provided.placeholder}
                                                </Box>
                                            )}
                                        </Droppable>
                                    </DragDropContext>
                                </Box>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Box className="config-box">
                                    <Typography variant="h6" className="panel-title">Trigger Configuration</Typography>
                                    <Box className="config-content">
                                        <Select
                                            value={whoValue}
                                            onChange={(e) => setWhoValue(e.target.value)}
                                            fullWidth
                                            displayEmpty
                                            className="config-select"
                                            disabled={currentWhoOptions.length === 0}
                                        >
                                            <MenuItem value="" disabled>Who Should receive this Feedback</MenuItem>
                                            {currentWhoOptions.map((option) => (
                                                <MenuItem key={option} value={option}>{option}</MenuItem>
                                            ))}
                                        </Select>
                                        <Box ref={whenDropdownRef}>
                                            <Select
                                                value={whenValue}
                                                onChange={handleWhenChange}
                                                fullWidth
                                                displayEmpty
                                                className="config-select"
                                            >
                                                <MenuItem value="" disabled>When Feedback should be Triggered</MenuItem>
                                                <MenuItem value="immediate">Immediate</MenuItem>
                                                <MenuItem value="schedule" onClick={handleScheduleClick}>Schedule</MenuItem>
                                            </Select>
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box className="config-box">
                                    <Typography variant="h6" className="panel-title">Feedback Life Span</Typography>
                                    <Box className="config-content">
                                        <Box className="lifespan-row">
                                            <Typography>Start Date</Typography>
                                            <Button
                                                variant="outlined"
                                                className="set-date-btn"
                                                endIcon={<Event />}
                                                onClick={(e) => handleOpenPicker(e, 'start')}
                                            >
                                                {startDate ? startDate.format('DD/MM/YY h:mm A') : 'Set Date/Time'}
                                            </Button>
                                        </Box>
                                        <Box className="lifespan-row">
                                            <Typography>End Date</Typography>
                                            <Button
                                                variant="outlined"
                                                className="set-date-btn"
                                                endIcon={<Event />}
                                                onClick={(e) => handleOpenPicker(e, 'end')}
                                            >
                                                {endDate ? endDate.format('DD/MM/YY h:mm A') : 'Set Date/Time'}
                                            </Button>
                                        </Box>
                                    </Box>
                                    <Popover
                                        open={Boolean(popoverAnchor)}
                                        anchorEl={popoverAnchor}
                                        onClose={handleClosePopover}
                                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                                    >
                                        <Box position="relative">
                                            <IconButton
                                                aria-label="close"
                                                onClick={handleClosePopover}
                                                sx={{
                                                    position: 'absolute',
                                                    right: 8,
                                                    top: 8,
                                                    zIndex: 1,
                                                }}
                                            >
                                                <CloseIcon />
                                            </IconButton>
                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                <StaticDateTimePicker
                                                    value={
                                                        activePicker === 'start' ? startDate :
                                                            activePicker === 'end' ? endDate :
                                                                scheduleDate
                                                    }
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
                            </Grid>
                        </Grid>

                        <Box className="send-action">
                            <Button variant="contained" className="send-btn" endIcon={feedbackId !== null ? <Check /> : <NoteAdd />} onClick={handleSubmit}>
                                {feedbackId !== null ? 'Update' : 'Create'}
                            </Button>
                        </Box>
                    </>
                )}
            </Paper>
        );
    }
);

export default FeedbackBuilder;