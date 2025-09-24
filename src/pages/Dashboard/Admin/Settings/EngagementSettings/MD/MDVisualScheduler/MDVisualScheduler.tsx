import React, { useState, useRef, useLayoutEffect } from 'react';
import { Box, Stack, Typography, IconButton, Tooltip, Button } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import {
    format,
    addMonths,
    subMonths,
    addYears,
    subYears,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    differenceInCalendarDays,
    startOfYear,
    addWeeks,
    subWeeks,
    isWithinInterval,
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

type ViewMode = 'Week' | 'Month' | 'Year';
type ScheduleType = 'Planned' | 'Scheduled';

const scheduledEvents: CalendarEvent[] = [
    { id: 1, title: 'Special Event', target: 'All Members', startDate: new Date('2025-09-03'), endDate: new Date('2025-09-03'), status: 'Approved', startTime: '09:00', endTime: '10:30' },
    { id: 6, title: 'Follow-up Meeting', target: 'Staff', startDate: new Date('2025-09-03'), endDate: new Date('2025-09-03'), status: 'Pending', startTime: '11:00', endTime: '12:00' },
    { id: 2, title: 'Siam Day Celebration', target: 'All Members', startDate: new Date('2025-09-18'), endDate: new Date('2025-09-18'), status: 'Pending', startTime: '12:00', endTime: '14:00' },
    { id: 3, title: 'Cricket', target: 'All Members', startDate: new Date('2025-09-22'), endDate: new Date('2025-09-22'), status: 'Rejected', startTime: '14:00', endTime: '15:30' },
];
const plannedEvents: CalendarEvent[] = [
    { id: 4, title: 'Q4 Budget Proposal', target: 'Board', startDate: new Date('2025-10-08'), endDate: new Date('2025-10-10'), status: 'Pending', startTime: '10:00', endTime: '11:00' },
    { id: 5, title: 'New Year Party Plan', target: 'Committee', startDate: new Date('2025-10-24'), endDate: new Date('2025-10-24'), status: 'Approved', startTime: '15:00', endTime: '16:00' },
];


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
    return (
        <Box className={`md-event-pill md-status-${event.status.toLowerCase()}`} style={style} onClick={() => onClick?.(event)}>
            <Typography component="div" className="md-event-title">{event.title}</Typography>
            <Typography component="div" className="md-event-details">Target: <Typography component="span" className="md-event-blue-text">{event.target}</Typography></Typography>
            <Typography component="div" className="md-event-details">
                <Typography component="span" className="md-event-blue-text">
                    {format(event.startDate, 'MMM dd')} - {format(event.endDate, 'MMM dd')}
                </Typography>
            </Typography>
        </Box>
    );
};


interface CalendarHeaderProps {
    currentDate: Date;
    viewMode: ViewMode;
    scheduleType: ScheduleType;
    onPrev: () => void;
    onNext: () => void;
    onViewChange: (newView: ViewMode) => void;
    onScheduleTypeChange: (newType: ScheduleType) => void;
}

const CalendarHeader: React.FC<CalendarHeaderProps> = ({ currentDate, viewMode, scheduleType, onPrev, onNext, onViewChange, onScheduleTypeChange }) => {
    const getHeaderText = () => {
        if (viewMode === 'Year') return format(currentDate, 'yyyy');
        if (viewMode === 'Month') return format(currentDate, 'MMMM, yyyy');
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
        return `${format(weekStart, 'MMMM d')} - ${format(weekEnd, 'd, yyyy')}`;
    };

    return (
        <Box className="md-calendar-header">
            <Stack direction="row" spacing={2} className="md-header-section">
                <SlidingToggleButton options={['Planned', 'Scheduled']} value={scheduleType} onChange={onScheduleTypeChange} />
            </Stack>
            <Stack direction="row" spacing={2} className="md-header-section md-month-navigation">
                <IconButton onClick={onPrev} size="small"><ArrowBackIosNewIcon fontSize="inherit" /></IconButton>
                <Typography variant="h6" className="md-month-display">{getHeaderText()}</Typography>
                <IconButton onClick={onNext} size="small"><ArrowForwardIosIcon fontSize="inherit" /></IconButton>
            </Stack>
            <Stack direction="row" spacing={2} className="md-header-section">
                <SlidingToggleButton options={['Week', 'Month', 'Year']} value={viewMode} onChange={onViewChange} />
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
                    {events.filter(e => isWithinInterval(e.startDate, { start: weekStart, end: weekEnd })).map(event => {
                        const dayIndex = differenceInCalendarDays(event.startDate, weekStart);
                        if (dayIndex < 0 || dayIndex > 6) return null;
                        const top = timeToPosition(event.startTime);
                        const bottom = timeToPosition(event.endTime);
                        const height = Math.max(bottom - top, 60);
                        const duration = differenceInCalendarDays(event.endDate, event.startDate) + 1;
                        return (
                            <EventPill key={event.id} event={event} onClick={onEventClick} style={{ position: 'absolute', gridColumn: `${dayIndex + 1} / span ${duration}`, top: `${top}px`, height: `${height}px`, left: '0.25rem', right: '0.25rem', zIndex: 1 }} />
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
                const startingEvents = events.filter(event => isSameDay(event.startDate, day)).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
                return (
                    <Box key={day.toString()} className={`md-day-cell ${!isSameMonth(day, currentDate) ? 'md-outside-month' : ''} ${isSameDay(day, today) ? 'md-today' : ''}`}>
                        <Typography component="span" className="md-day-number">{format(day, 'd')}</Typography>
                        <Box className="md-events-container">
                            {startingEvents.map((event, index) => {
                                const duration = differenceInCalendarDays(event.endDate, event.startDate) + 1;
                                return <EventPill key={event.id} event={event} onClick={onEventClick} style={{ width: `calc(${duration * 100}% - 0.5rem)`, zIndex: 10 + index }} />;
                            })}
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
};

interface MiniCalendarProps {
    month: Date;
    events: CalendarEvent[];
    onMonthClick: (date: Date) => void;
}

const MiniCalendar: React.FC<MiniCalendarProps> = ({ month, events, onMonthClick }) => {
    const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: gridStart, end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) });
    return (
        <Box className="md-mini-calendar" onClick={() => onMonthClick(month)}>
            <Box className="md-month-title">{format(month, 'MMMM')}</Box>
            <Box className="md-mini-grid">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => <Typography component="span" key={d} className="md-day-header">{d}</Typography>)}
                {days.map((day, i) => {
                    const eventsOnDay = events.filter(e => isSameDay(e.startDate, day));
                    const hasEvents = eventsOnDay.length > 0;
                    const tooltipContent = hasEvents ? (<Box>{eventsOnDay.map(e => <EventPill key={e.id} event={e} />)}</Box>) : '';
                    return (
                        <Tooltip title={tooltipContent} key={i} arrow placement="top" componentsProps={{ tooltip: { className: 'md-year-view-tooltip' }, arrow: { className: 'md-year-view-tooltip-arrow' } }}>
                            <Box component="span" className={`md-day-cell ${!isSameMonth(day, month) ? 'md-outside-month' : ''} ${hasEvents ? 'md-has-event' : ''}`}>
                                {format(day, 'd')}
                                {hasEvents && <Box className="md-event-dots-container">{eventsOnDay.slice(0, 2).map(e => <Box key={e.id} className={`md-event-dot md-status-${e.status.toLowerCase()}`}></Box>)}</Box>}
                            </Box>
                        </Tooltip>
                    );
                })}
            </Box>
        </Box>
    );
};

interface YearViewProps {
    currentDate: Date;
    events: CalendarEvent[];
    onMonthClick: (date: Date) => void;
}

const YearView: React.FC<YearViewProps> = ({ currentDate, events, onMonthClick }) => {
    const months = Array.from({ length: 12 }).map((_, i) => addMonths(startOfYear(currentDate), i));
    return (
        <Box className="md-year-view-container">
            {months.map(month => {
                const eventsInMonth = events.filter(e => isWithinInterval(e.startDate, { start: startOfMonth(month), end: endOfMonth(month) }));
                return <MiniCalendar key={format(month, 'yyyy-MM')} month={month} events={eventsInMonth} onMonthClick={onMonthClick} />;
            })}
        </Box>
    );
};


const MDVisualScheduler: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date('2025-09-17'));
    const [viewMode, setViewMode] = useState<ViewMode>('Week');
    const [scheduleType, setScheduleType] = useState<ScheduleType>('Scheduled');

    const handlePrev = () => setCurrentDate(current => viewMode === 'Week' ? subWeeks(current, 1) : viewMode === 'Month' ? subMonths(current, 1) : subYears(current, 1));
    const handleNext = () => setCurrentDate(current => viewMode === 'Week' ? addWeeks(current, 1) : viewMode === 'Month' ? addMonths(current, 1) : addYears(current, 1));
    const handleEventClick = (event: CalendarEvent) => { setViewMode('Week'); setCurrentDate(event.startDate); };
    const handleMonthClickFromYear = (date: Date) => { setViewMode('Month'); setCurrentDate(date); };
    const eventsToDisplay = scheduleType === 'Scheduled' ? scheduledEvents : plannedEvents;

    return (
        <Box className="md-visual-scheduler-container">
            <CalendarHeader currentDate={currentDate} viewMode={viewMode} scheduleType={scheduleType} onPrev={handlePrev} onNext={handleNext} onViewChange={setViewMode} onScheduleTypeChange={setScheduleType} />
            {viewMode === 'Week' && <WeekView currentDate={currentDate} events={eventsToDisplay} onEventClick={handleEventClick} />}
            {viewMode === 'Month' && <MonthView currentDate={currentDate} events={eventsToDisplay} onEventClick={handleEventClick} />}
            {viewMode === 'Year' && <YearView currentDate={currentDate} events={eventsToDisplay} onMonthClick={handleMonthClickFromYear} />}
        </Box>
    );
};

export default MDVisualScheduler;