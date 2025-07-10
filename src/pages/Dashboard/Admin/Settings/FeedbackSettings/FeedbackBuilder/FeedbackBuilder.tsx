import React, { useEffect, useState, forwardRef, useMemo } from 'react';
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
    Popover,
} from '@mui/material';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';
import { Edit, Autorenew, NoteAdd, AutoAwesome, DragIndicator, Event, Add as AddIcon, Close as CloseIcon, Check } from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { apiGet, apiPost, apiPut } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import './FeedbackBuilder.scss';

dayjs.extend(utc);
dayjs.extend(timezone);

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
const mockWhoOptionsMap: { [key: string]: string[] } = {
    classes: [
        'All Class-Bookers',
        'First-Time Class Bookers',
        'Frequent No-Shows',
        'Class Pass Expired',
    ],
    wallet: [
        'All Wallet Users',
        'Wallet Linked But Never Used',
        'Wallet Refund Requested',
    ],
    survey: ['All Members', 'New Members'],
    campaign: ['All Members', 'New Members'],
    events: ['All Event Attendees', 'First-time Attendees'],
};
interface Category {
    id: number;
    name: string;
}

interface ServiceType {
    id: number;
    name: string;
    isActive?: boolean;
    categories: Category[];
}

interface Question {
    id: number;
    text: string;
    category: string;
}

interface FeedbackBuilderProps {
    feedbackId: number | null;
    onEditComplete: () => void;
    branchId: number;
    onCreate: () => void;
}

const FeedbackBuilder = forwardRef<HTMLDivElement, FeedbackBuilderProps>(
    ({ feedbackId, onEditComplete, branchId, onCreate }, ref) => {
        const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
        const [alertMessage, setAlertMessage] = useState<string>("");
        const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");
        const [isExpanded, setIsExpanded] = useState(false);
        const [questions, setQuestions] = useState<Question[]>([]);
        const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
        const [editingQuestionText, setEditingQuestionText] = useState<string>('');
        const [service, setService] = useState('pt_session');
        const [type, setType] = useState('All');
        const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
        const [selectedServiceId, setSelectedServiceId] = useState<number | ''>('');
        const [selectedCategoryId, setSelectedCategoryId] = useState<number | ''>('');
        const [currentCategories, setCurrentCategories] = useState<Category[]>([]);
        const [feedbackName, setFeedbackName] = useState('');
        const [feedbackPurpose, setFeedbackPurpose] = useState('');
        const [purposeError, setPurposeError] = useState(false);
        const [currentTypes, setCurrentTypes] = useState<string[]>(typeOptionsMap.pt_session);
        const [serviceCount, setServiceCount] = useState(5);
        const [whoValue, setWhoValue] = useState('');
        const [currentWhoOptions, setCurrentWhoOptions] = useState<string[]>([]);
        const [isWhoLoading, setIsWhoLoading] = useState(false);
        const [whenValue, setWhenValue] = useState('');
        const [scheduleDate, setScheduleDate] = useState<Dayjs | null>(null);
        const [startDate, setStartDate] = useState<Dayjs | null>(null);
        const [endDate, setEndDate] = useState<Dayjs | null>(null);
        const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
        const [activePicker, setActivePicker] = useState<'start' | 'end' | 'schedule' | null>(null);
        const whenDropdownRef = React.useRef<HTMLDivElement>(null);
        const employeeCount = 7 - serviceCount;
        const sentimentCount = 3;
        const activeServiceTypes = useMemo(() => serviceTypes.filter(s => s.isActive), [serviceTypes]);

        const resetForm = () => {
            setFeedbackName('');
            setFeedbackPurpose('');
            setQuestions([]);
            setService('pt_session');
            setType('All');
            setCurrentTypes(typeOptionsMap.pt_session);
            setServiceCount(5);
            setWhoValue('');
            setWhenValue('');
            setScheduleDate(null);
            setStartDate(null);
            setEndDate(null);
        };

        useEffect(() => {
            if (branchId) {
                Promise.all([
                    apiGet(API.get_service_types_with_categories_api(branchId)),
                    apiGet(API.get_service_types_api(branchId))
                ]).then(([categoriesResponse, statusesResponse]) => {
                    if (categoriesResponse.status.code === 1000 && Array.isArray(categoriesResponse.data) &&
                        statusesResponse.status.code === 1000 && Array.isArray(statusesResponse.data)) {
                        const statusesMap = new Map(statusesResponse.data.map((s: any) => [s.id, s.isActive]));
                        const mergedServiceTypes = categoriesResponse.data.map((service: any) => ({
                            ...service,
                            isActive: statusesMap.get(service.id) ?? false
                        }));

                        setServiceTypes(mergedServiceTypes);
                    } else {
                        showAlert('Failed to load service types.', 'error');
                    }
                }).catch(error => showAlert(error.message || 'An error occurred while fetching service types.', 'error'));
            }
        }, [branchId]);

        useEffect(() => {
            if (feedbackId !== null && serviceTypes.length > 0) {
                setIsExpanded(true);
                apiGet(API.get_feedback_form_details_api(feedbackId, branchId))
                    .then(response => {
                        if (response.status.code === 1000 && response.data) {
                            const data = response.data;
                            setFeedbackName(data.feedbackName);
                            setService(data.serviceType);
                            setType(data.serviceCategory);
                            setFeedbackPurpose(data.feedbackPurpose);
                            setQuestions(data.questions.map((q: any, index: number) => ({ id: q.id || index, ...q })));
                            setWhoValue(data.triggerFor);
                            setWhenValue(data.triggerCondition);
                            setScheduleDate(data.scheduleDateTime ? dayjs.unix(data.scheduleDateTime) : null);
                            setStartDate(data.startDate ? dayjs.unix(data.startDate) : null);
                            setEndDate(data.endDate ? dayjs.unix(data.endDate) : null);
                            setServiceCount(data.serviceQuestionCount);
                            setSelectedServiceId(data.serviceTypeId);
                            const serviceData = serviceTypes.find(s => s.id === data.serviceTypeId);
                            if (serviceData) {
                                setCurrentCategories(serviceData.categories);
                                setSelectedCategoryId(data.serviceCategoryId);
                            }
                        } else {
                            resetForm();
                            showAlert(response.status.message || 'Failed to fetch feedback details.', 'error');
                        }
                    })
                    .catch(error => {
                        showAlert(error.message || 'An error occurred while fetching details.', 'error');
                    });
            } else if (feedbackId === null) {
                setIsExpanded(false);
            }
        }, [feedbackId, serviceTypes]);

        useEffect(() => {
            const fetchWhoOptions = () => {
                setIsWhoLoading(true);
                let apiCall;

                if (service === 'pt_session') {
                    apiCall = apiGet(API.GET_PT_RECIPIENT_OPTIONS_API);
                } else if (service === 'offers') {
                    apiCall = apiGet(API.GET_GT_RECIPIENT_OPTIONS_API);
                } else {
                    setCurrentWhoOptions(mockWhoOptionsMap[service] || []);
                    setIsWhoLoading(false);
                    return;
                }

                apiCall.then(response => {
                    if (response.status.code === 1000 && response.data) {
                        const combinedOptions = Object.values(response.data).flat();
                        setCurrentWhoOptions(combinedOptions as string[]);
                    } else {
                        setCurrentWhoOptions([]);
                        showAlert(response.status.message || 'Could not load audience options.', 'error');
                    }
                }).catch(error => {
                    setCurrentWhoOptions([]);
                    showAlert(error.message || 'An error occurred while fetching audience options.', 'error');
                }).finally(() => {
                    setIsWhoLoading(false);
                });
            };

            if (service) {
                fetchWhoOptions();
            }
        }, [service]);

        useEffect(() => {
            if (whenValue === 'schedule') {
                setStartDate(scheduleDate);
            }
        }, [scheduleDate, whenValue]);

        const handleToggleExpand = () => {
            const newExpandedState = !isExpanded;
            setIsExpanded(newExpandedState);
            if (newExpandedState === true || newExpandedState === false) {
                onEditComplete();
            }
        };

        const showAlert = (
            message: string,
            severity: "error" | "info" | "success" | "warning"
        ) => {
            setIsAlertVisible(true);
            setAlertMessage(message);
            setAlertSeverity(severity);
        };

        const handleGenerateQuestions = () => {
            if (!feedbackPurpose.trim()) {
                setPurposeError(true);
                return;
            }
            const payload = {
                serviceType: service,
                serviceCategory: type,
                feedbackPurpose: feedbackPurpose,
                serviceQuestions: serviceCount,
                employeeQuestions: employeeCount,
                sentimentQuestions: sentimentCount,
            };

            apiPost(API.GENERATE_FEEDBACK_QUESTIONS_API, payload)
                .then(response => {
                    if (response.status.code === 1000 && response.data.questions) {
                        const newQuestions = response.data.questions.map((q: any) => ({
                            id: q.id,
                            text: q.question,
                            category: q.category,
                        }));
                        setQuestions(newQuestions);
                        showAlert('Questions generated successfully!', 'success');
                    } else {
                        showAlert(response.status.message || 'Failed to generate questions.', 'error');
                    }
                })
                .catch(error => {
                    showAlert(error.message || 'An error occurred while generating questions.', 'error');
                });
        };

        const handleRegenerateQuestion = (questionId: number, currentQuestionText: string, category: string) => {
            if (!currentQuestionText.trim()) {
                showAlert('Cannot regenerate an empty question.', 'warning');
                return;
            }
            const payload = {
                oldQuestion: currentQuestionText,
                category: category,
                serviceType: service,
                serviceCategory: type,
                feedbackPurpose: feedbackPurpose,
            };

            apiPost(API.REGENERATE_FEEDBACK_QUESTION_API, payload)
                .then(response => {
                    if (response.status.code === 1000 && response.data && response.data.question) {
                        const updatedQuestions = questions.map(q =>
                            q.id === questionId ? { ...q, text: response.data.question } : q
                        );
                        setQuestions(updatedQuestions);
                        showAlert('Question regenerated successfully!', 'success');
                    } else {
                        showAlert(response.status.message || 'Failed to regenerate question.', 'error');
                    }
                })
                .catch(error => {
                    showAlert(error.message || 'An error occurred while regenerating the question.', 'error');
                });
        };

        const handleEditClick = (question: Question) => {
            setEditingQuestionId(question.id);
            setEditingQuestionText(question.text);
        };

        const handleSaveEdit = () => {
            if (!editingQuestionId) return;
            const updatedQuestions = questions.map(q =>
                q.id === editingQuestionId ? { ...q, text: editingQuestionText } : q
            );
            setQuestions(updatedQuestions);
            setEditingQuestionId(null);
            setEditingQuestionText('');
        };

        const handleSubmit = () => {
            if (!feedbackName.trim()) {
                showAlert('Feedback Name is a required field.', 'warning');
                return;
            }
            if (!feedbackPurpose.trim()) {
                setPurposeError(true);
                return;
            } else {
                setPurposeError(false);
            }
            if (questions.length === 0) {
                showAlert('Please generate questions before proceeding.', 'warning');
                return;
            }
            if (!whoValue) {
                showAlert('Please select an audience (Who).', 'warning');
                return;
            }
            if (!whenValue) {
                showAlert('Please select a trigger condition (When).', 'warning');
                return;
            }
            if (!startDate) {
                showAlert('Start Date is a required field.', 'warning');
                return;
            }
            if (!endDate) {
                showAlert('End Date is a required field.', 'warning');
                return;
            }

            const payload = {
                branchId,
                feedbackName,
                serviceTypeId: selectedServiceId,
                serviceCategoryId: selectedCategoryId,
                feedbackPurpose: feedbackPurpose,
                questions: questions.map(q => ({
                    id: q.id,
                    text: q.text,
                    category: q.category
                })),
                triggerFor: whoValue,
                triggerCondition: whenValue,
                scheduleDateTime: scheduleDate ? scheduleDate.unix() : null,
                startDate: startDate ? startDate.unix() : null,
                endDate: endDate ? endDate.unix() : null,
                serviceQuestionCount: serviceCount,
                employeeQuestionCount: employeeCount,
                sentimentQuestionCount: sentimentCount,
            };

            if (feedbackId) {
                apiPut(API.update_feedback_form_api(feedbackId), payload)
                    .then(response => {
                        if (response.status.code === 1000) {
                            showAlert('Feedback updated successfully!', 'success');
                            onCreate();
                            onEditComplete();
                        } else {
                            showAlert(response.status.message || 'Failed to update feedback.', 'error');
                        }
                    })
                    .catch(error => {
                        showAlert(error.message || 'An error occurred while updating feedback.', 'error');
                    });
            } else {
                apiPost(API.CREATE_FEEDBACK_FORM_API, payload)
                    .then(response => {
                        if (response.status.code === 1000) {
                            showAlert('Feedback created successfully!', 'success');
                            onCreate();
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

        const handleOpenPicker = (event: React.MouseEvent<HTMLButtonElement>, picker: 'start' | 'end' | 'schedule') => {
            if (picker === 'schedule' && !scheduleDate) {
                setScheduleDate(dayjs());
            }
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

        const handleAcceptPicker = (newValue: Dayjs | null) => {
            handleDateChange(newValue);
            if (activePicker === 'schedule' && scheduleDate) {
                showAlert(`Success! Scheduled on ${scheduleDate.format('DD/MM/YY h:mm A')}.`, "success");
            }
            handleClosePopover();
        };

        const handleDateChange = (newValue: Dayjs | null) => {
            if (activePicker === 'start') {
                if (newValue && newValue.isBefore(dayjs().startOf('minute'))) {
                    showAlert('Start date cannot be in the past.', 'warning');
                    return;
                }
                setStartDate(newValue);
                if (newValue && endDate && newValue.isAfter(endDate)) {
                    setEndDate(null);
                    showAlert('End date was cleared as it cannot be before the start date.', 'info');
                }
            } else if (activePicker === 'end') {
                if (newValue && startDate && newValue.isBefore(startDate)) {
                    showAlert('End date cannot be before the start date.', 'warning');
                    return;
                }
                setEndDate(newValue);
            } else if (activePicker === 'schedule') {
                if (newValue && newValue.isBefore(dayjs().startOf('minute'))) {
                    showAlert('Schedule date cannot be in the past.', 'warning');
                    return;
                }
                setScheduleDate(newValue);
            }
        };
        const handleWhenChange = (event: SelectChangeEvent<string>) => {
            const newWhenValue = event.target.value;
            setWhenValue(newWhenValue);
            if (newWhenValue === 'immediate') {
                setStartDate(dayjs.tz(dayjs(), "Asia/Kolkata"));
                setScheduleDate(null);
            } else if (newWhenValue !== 'schedule') {
                setStartDate(null);
                setEndDate(null);
            }
        };

        const handleScheduleClick = (event: React.MouseEvent<HTMLElement>) => {
            if (!scheduleDate) {
                setScheduleDate(dayjs().tz("Asia/Kolkata"));
            }
            setPopoverAnchor(event.currentTarget);
            setActivePicker('schedule');
        };

        const handleServiceChange = (event: SelectChangeEvent<number>) => {
            const newServiceId = event.target.value as number;
            setSelectedServiceId(newServiceId);

            const serviceData = serviceTypes.find(s => s.id === newServiceId);
            if (serviceData && serviceData.categories) {
                setCurrentCategories(serviceData.categories);
                // Select the first category by default
                if (serviceData.categories.length > 0) {
                    setSelectedCategoryId(serviceData.categories[0].id);
                } else {
                    setSelectedCategoryId('');
                }
            } else {
                setCurrentCategories([]);
                setSelectedCategoryId('');
            }
            setWhoValue(''); // Reset audience dropdown
        };

        const handleCategoryChange = (event: SelectChangeEvent<number>) => {
            setSelectedCategoryId(event.target.value as number);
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
                            <Grid item xs={12} md={4} className="left-controls-section">
                                <Select
                                    value={selectedServiceId}
                                    onChange={handleServiceChange}
                                    fullWidth
                                    className="control-item green-select"
                                    displayEmpty
                                >
                                    <MenuItem value="" disabled>Select Service</MenuItem>
                                    {activeServiceTypes.map(service => (
                                        <MenuItem key={service.id} value={service.id}>{service.name}</MenuItem>
                                    ))}
                                </Select>
                                <Select
                                    value={selectedCategoryId}
                                    onChange={handleCategoryChange}
                                    fullWidth
                                    className="control-item green-select"
                                    disabled={currentCategories.length === 0}
                                    displayEmpty
                                >
                                    <MenuItem value="" disabled>Select Category</MenuItem>
                                    {currentCategories.map((cat) => (
                                        <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                                    ))}
                                </Select>
                                <TextField
                                    label="Feedback Purpose"
                                    required
                                    fullWidth
                                    multiline
                                    rows={2}
                                    className="control-item purpose-field"
                                    value={feedbackPurpose}
                                    onChange={(e) => {
                                        setFeedbackPurpose(e.target.value);
                                        if (purposeError) {
                                            setPurposeError(false);
                                        }
                                    }}
                                    inputProps={{ maxLength: 250 }}
                                    error={purposeError}
                                    helperText={purposeError ? "Purpose is required" : `${feedbackPurpose.length}/250`}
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
                                <Button variant="contained" className="generate-btn control-item" startIcon={<AutoAwesome />} onClick={handleGenerateQuestions}>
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
                                            disabled={feedbackId !== null}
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
                                                                    <Box className="q-name">
                                                                        {editingQuestionId === q.id ? (
                                                                            <TextField
                                                                                fullWidth
                                                                                variant="standard"
                                                                                value={editingQuestionText}
                                                                                onChange={(e) => setEditingQuestionText(e.target.value)}
                                                                                autoFocus
                                                                                onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
                                                                            />
                                                                        ) : (
                                                                            <Typography>Q{index + 1}: {q.text}</Typography>
                                                                        )}
                                                                    </Box>
                                                                    <Box className="q-actions">
                                                                        {editingQuestionId === q.id ? (
                                                                            <IconButton size="small" onClick={handleSaveEdit}>
                                                                                <Check fontSize="inherit" />
                                                                            </IconButton>
                                                                        ) : (
                                                                            <>
                                                                                <IconButton size="small" onClick={() => handleEditClick(q)}><Edit fontSize="inherit" /></IconButton>
                                                                                <IconButton size="small" onClick={() => handleRegenerateQuestion(q.id, q.text, q.category)}><Autorenew fontSize="inherit" /></IconButton>
                                                                            </>
                                                                        )}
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
                                            disabled={isWhoLoading || currentWhoOptions.length === 0}
                                        >
                                            <MenuItem value="" disabled>
                                                {isWhoLoading ? 'Loading...' : 'Who Should receive this Feedback'}
                                            </MenuItem>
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
                                                <MenuItem value="schedule" onClick={(e) => handleScheduleClick(e)}>Schedule</MenuItem>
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
                                                disabled={whenValue === 'schedule' || whenValue === 'immediate'}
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
                                        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                    >
                                        <Box className="popover-content">
                                            <IconButton
                                                aria-label="close"
                                                onClick={handleClosePopover}
                                                className="popover-close-button"
                                                sx={{ marginLeft: '18rem' }}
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
                                                    minDate={activePicker === 'end' ? (startDate || dayjs()) : dayjs()}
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