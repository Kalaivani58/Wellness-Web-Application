import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { Box, Stack, Typography, IconButton, Button } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import {
    format,
    addMonths,
    subMonths,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    differenceInCalendarDays,
    addWeeks,
    subWeeks,
    isWithinInterval,
    startOfDay,
    endOfDay
} from 'date-fns';
import './MDVisualScheduler.scss';

interface CalendarEvent {
    id: number;
    title: string;
    target: string;
    startDate: Date;
    endDate: Date;
    status: 'Approved' | 'Pending' | 'Rejected';
    startTime?: string;
    endTime?: string;
}

type ViewMode = 'Week' | 'Month';

interface SlidingToggleButtonProps<T extends string> {
    options: T[];
    value: T;
    onChange: (newValue: T) => void;
}

const SlidingToggleButton = <T extends string>({ options, value, onChange }: SlidingToggleButtonProps<T>) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [sliderStyle, setSliderStyle] = useState({});

    useLayoutEffect(() => {
        const activeButton = containerRef.current?.querySelector<HTMLButtonElement>('.md-option-button.md-active');
        if (activeButton) {
            setSliderStyle({ left: `${activeButton.offsetLeft}px`, width: `${activeButton.offsetWidth}px` });
        }
    }, [value, options]);

    return (
        <Box className="md-sliding-toggle-container" ref={containerRef}>
            <Box className="md-slider" style={sliderStyle} />
            {options.map((option) => (
                <Button key={option} className={`md-option-button ${value === option ? 'md-active' : ''}`} onClick={() => onChange(option)} disableRipple>
                    {option}
                </Button>
            ))}
        </Box>
    );
};

interface EventPillProps {
    event: CalendarEvent;
    onClick?: (event: CalendarEvent) => void;
    style?: React.CSSProperties;
}

const EventPill: React.FC<EventPillProps> = ({ event, onClick, style }) => {
    const formatEventTime = (timeStr?: string) => {
        if (!timeStr) return '';
        const [hoursStr, minutesStr] = timeStr.split(':');
        const hours = parseInt(hoursStr, 10);
        const minutes = parseInt(minutesStr, 10);
        const period = hours >= 12 ? 'PM' : 'AM';
        const h = hours % 12 || 12;
        const m = minutes > 0 ? `:${minutesStr}` : ''; 
        return `${h}${m}${period}`;
    };

    return (
        <Box className={`md-event-pill md-status-${event.status.toLowerCase()}`} style={style} onClick={() => onClick?.(event)}>
            <Typography component="div" className="md-event-title">{event.title}</Typography>
            {event.startTime && (
                <Typography component="div" className="md-event-time">{formatEventTime(event.startTime)}</Typography>
            )}
        </Box>
    );
};

interface CalendarHeaderProps {
    currentDate: Date;
    viewMode: ViewMode;
    onPrev: () => void;
    onNext: () => void;
    onViewChange: (newView: ViewMode) => void;
}

const CalendarHeader: React.FC<CalendarHeaderProps> = ({ currentDate, viewMode, onPrev, onNext, onViewChange }) => {
    const getHeaderText = () => {
        if (viewMode === 'Month') return format(currentDate, 'MMMM, yyyy');
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
        return `${format(weekStart, 'MMMM d')} - ${format(weekEnd, 'd, yyyy')}`;
    };

    return (
        <Box className="md-calendar-header">
            <Stack direction="row" spacing={2} className="md-header-section">
                
            </Stack>
            <Stack direction="row" spacing={2} className="md-header-section md-month-navigation">
                <IconButton onClick={onPrev} size="small"><ArrowBackIosNewIcon fontSize="inherit" /></IconButton>
                <Typography variant="h6" className="md-month-display">{getHeaderText()}</Typography>
                <IconButton onClick={onNext} size="small"><ArrowForwardIosIcon fontSize="inherit" /></IconButton>
            </Stack>
            <Stack direction="row" spacing={2} className="md-header-section">
                <SlidingToggleButton options={['Week', 'Month']} value={viewMode} onChange={onViewChange} />
            </Stack>
        </Box>
    );
};

interface ViewProps {
    currentDate: Date;
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
}

const WeekView: React.FC<ViewProps> = ({ currentDate, events, onEventClick }) => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
    const hours = Array.from({ length: 11 }, (_, i) => i + 7);

    const timeToPosition = (time: string = "07:00") => {
        const [hour, minute] = time.split(':').map(Number);
        return (hour - 7) * 60 + minute;
    };

    const formatAmPm = (hour: number) => {
        if (hour === 12) return '12 pm';
        if (hour > 12) return `${hour - 12} pm`;
        return `${hour} am`;
    };

    const eventInstances = events.flatMap(event => {
        const eventStart = startOfDay(event.startDate);
        const eventEnd = endOfDay(event.endDate);
        const intervalDays = eachDayOfInterval({ start: eventStart, end: eventEnd });
        
        return intervalDays.map(day => ({
            ...event,
            currentDay: day, 
        }));
    });

    return (
        <Box className="md-week-view-container">
            <Box className="md-week-header">
                <Box className="md-time-header-cell" />
                {days.map(day => (
                    <Box key={day.toString()} className="md-day-header-cell">
                        <Typography variant="caption">{format(day, 'eee').toUpperCase()}</Typography>
                        <Typography variant="h6">{format(day, 'd')}</Typography>
                    </Box>
                ))}
            </Box>
            <Box className="md-week-body">
                <Box className="md-time-column">
                    {hours.map(hour => <Box key={hour} className="md-time-label-cell"><Typography variant="caption">{formatAmPm(hour)}</Typography></Box>)}
                </Box>
                <Box className="md-grid-area">
                    {Array.from({ length: 11 * 7 }).map((_, i) => <Box key={i} className="md-grid-cell" />)}
                    {eventInstances.filter(instance => isWithinInterval(instance.currentDay, { start: weekStart, end: weekEnd })).map((instance) => {
                        const dayIndex = differenceInCalendarDays(instance.currentDay, weekStart);
                        const top = timeToPosition(instance.startTime);
                        
                        return (
                            <EventPill 
                                key={`${instance.id}-${instance.currentDay.toISOString()}`} 
                                event={instance} 
                                onClick={onEventClick} 
                                style={{ 
                                    position: 'absolute', 
                                    gridColumn: `${dayIndex + 1} / span 1`, 
                                    top: `${top}px`, 
                                    height: 'auto',
                                    minHeight: '34px',
                                    left: '0.25rem', 
                                    right: '0.25rem', 
                                    zIndex: 1 
                                }} 
                            />
                        );
                    })}
                </Box>
            </Box>
        </Box>
    );
};

const MonthView: React.FC<ViewProps> = ({ currentDate, events, onEventClick }) => {
    const monthStart = startOfMonth(currentDate);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const gridEnd = endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
    const today = new Date();

    return (
        <Box className="md-calendar-grid md-month-view-grid">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => <Box key={day} className="md-day-header">{day}</Box>)}
            {days.map((day) => {
                const daysEvents = events.filter(event => 
                    isWithinInterval(day, { start: startOfDay(event.startDate), end: endOfDay(event.endDate) })
                ).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

                return (
                    <Box key={day.toString()} className={`md-day-cell ${!isSameMonth(day, currentDate) ? 'md-outside-month' : ''} ${isSameDay(day, today) ? 'md-today' : ''}`}>
                        <Typography component="span" className="md-day-number">{format(day, 'd')}</Typography>
                        <Box className="md-events-container">
                            {daysEvents.map((event, index) => {
                                return <EventPill key={`${event.id}-${day}`} event={event} onClick={onEventClick} style={{ width: '100%', zIndex: 10 + index }} />;
                            })}
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
};

const MDVisualScheduler: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState<ViewMode>('Week');
    const [events, setEvents] = useState<CalendarEvent[]>([]);

    const loadEvents = () => {
        const stored = localStorage.getItem('scheduledSessions');
        if (stored) {
            const parsed = JSON.parse(stored);
            const mappedEvents = parsed.map((s: any) => {
                const startDate = new Date(s.startDate);
                const endDate = new Date(s.endDate);
                const startHours = startDate.getHours().toString().padStart(2, '0');
                const startMinutes = startDate.getMinutes().toString().padStart(2, '0');
                
                return {
                    id: s.id,
                    title: s.sessionName,
                    target: s.targetAudience || 'All',
                    startDate: startDate,
                    endDate: endDate,
                    status: s.status,
                    startTime: `${startHours}:${startMinutes}`,
                    endTime: '00:00'
                };
            });
            setEvents(mappedEvents);
        }
    };

    useEffect(() => {
        loadEvents();
        window.addEventListener('sessionListUpdated', loadEvents);
        return () => window.removeEventListener('sessionListUpdated', loadEvents);
    }, []);

    const handlePrev = () => setCurrentDate(current => viewMode === 'Week' ? subWeeks(current, 1) : subMonths(current, 1));
    const handleNext = () => setCurrentDate(current => viewMode === 'Week' ? addWeeks(current, 1) : addMonths(current, 1));
    const handleEventClick = (event: CalendarEvent) => { setViewMode('Week'); setCurrentDate(event.startDate); };

    return (
        <Box className="md-visual-scheduler-container">
            <CalendarHeader currentDate={currentDate} viewMode={viewMode} onPrev={handlePrev} onNext={handleNext} onViewChange={setViewMode} />
            {viewMode === 'Week' && <WeekView currentDate={currentDate} events={events} onEventClick={handleEventClick} />}
            {viewMode === 'Month' && <MonthView currentDate={currentDate} events={events} onEventClick={handleEventClick} />}
        </Box>
    );
};

export default MDVisualScheduler;