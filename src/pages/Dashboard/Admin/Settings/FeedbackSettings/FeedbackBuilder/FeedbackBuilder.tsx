import React, { useState } from 'react';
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
    Chip
} from '@mui/material';
import { Edit, Autorenew, CalendarToday, Send, AutoAwesome, DragIndicator } from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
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
    survey: [], // No types for Survey
    wallet: ['Wallet'],
    campaign: [], // No types for Campaign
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

const mockQuestions = [
    { id: 1, text: 'How would you rate the cleanliness of the gym facility?', category: 'Service' },
    { id: 2, text: 'How satisfied are you with the equipment availability and condition?', category: 'Employee' },
    { id: 3, text: 'How do you rate the trainer’s professionalism and support?', category: 'Service' },
    { id: 4, text: 'How would you rate the overall ambiance and environment of the gym?', category: 'Sentiment' },
    { id: 5, text: 'How likely are you to recommend this gym to a friend or colleague?', category: 'Employee' },
    // { id: 6, text: 'How would you rate the cleanliness of the gym facility?', category: 'Service' },
    // { id: 7, text: 'How satisfied are you with the equipment availability and condition?', category: 'Employee' },
    // { id: 8, text: 'How do you rate the trainer’s professionalism and support?', category: 'Service' },
    // { id: 9, text: 'How would you rate the overall ambiance and environment of the gym?', category: 'Sentiment' },
    // { id: 10, text: 'How likely are you to recommend this gym to a friend or colleague?', category: 'Employee' },
];

const FeedbackBuilder = () => {
    const [questions, setQuestions] = useState(mockQuestions);
    const [service, setService] = useState('pt_session');
    const [type, setType] = useState('All');
    const [currentTypes, setCurrentTypes] = useState<string[]>(typeOptionsMap.pt_session);
    const [serviceCount, setServiceCount] = useState(4);
    const employeeCount = 7 - serviceCount;
    const sentimentCount = 3;

    const handleServiceChange = (event: any) => {
        const newService = event.target.value;
        setService(newService);

        const newTypes = typeOptionsMap[newService] || [];
        setCurrentTypes(newTypes);

        // Reset type selection
        if (newTypes.length > 0) {
            setType(newTypes[0]);
        } else {
            setType('');
        }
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
        <Paper className="feedback-builder-container" elevation={10}>
            <Typography variant="h5" className="builder-title">
                Feedback Builder – Service, Employee & Sentiment
            </Typography>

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
                    <TextField label="Feedback Purpose" fullWidth multiline rows={2} className="control-item purpose-field" />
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

                    {/* Employee Questions (Calculated) */}
                    <Box className="question-counts control-item">
                        <Typography>Employee Questions</Typography>
                        <Box className="count-display static">
                            <Typography>{employeeCount}</Typography>
                        </Box>
                    </Box>

                    {/* Sentiment Questions (Fixed) */}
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

                {/* Right Panel */}
                <Grid item xs={12} md={8}>
                    <Box className="questions-container">
                        <Box className="questions-header">
                            <TextField
                                variant="outlined"
                                placeholder="Feedback Name"
                                size="small"
                                className="q-name-input"
                                disabled
                                InputProps={{
                                    className: "q-name-input-props"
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

                {/* === BOTTOM ROW === */}
                <Grid item xs={12} md={6}>
                    <Box className="config-box">
                        <Typography variant="h6" className="panel-title">Trigger Configuration</Typography>
                        <Box className="config-content">
                            <Select defaultValue="who" fullWidth>
                                <MenuItem value="who">Who Should receive this Feedback</MenuItem>
                            </Select>
                            <Select defaultValue="when" fullWidth>
                                <MenuItem value="when">When Feedback should be Triggered</MenuItem>
                            </Select>
                        </Box>
                    </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Box className="config-box">
                        <Typography variant="h6" className="panel-title">Feedback Life Span</Typography>
                        <Box className="config-content lifespan-content">
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DateTimePicker
                                    label="Start Date"
                                    slots={{ openPickerIcon: CalendarToday }}
                                    slotProps={{ textField: { fullWidth: true, variant: 'outlined' } }}
                                />
                                <DateTimePicker
                                    label="End Date"
                                    slots={{ openPickerIcon: CalendarToday }}
                                    slotProps={{ textField: { fullWidth: true, variant: 'outlined' } }}
                                />
                            </LocalizationProvider>
                        </Box>
                    </Box>
                </Grid>
            </Grid>

            <Box className="send-action">
                <Button variant="contained" className="send-btn" endIcon={<Send />}>Send</Button>
            </Box>
        </Paper>
    );
};

export default FeedbackBuilder;