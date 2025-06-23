import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    Typography,
    Box,
    Avatar,
    List,
    ListItem,
    ListItemText,
    LinearProgress,
    Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EventNoteIcon from '@mui/icons-material/EventNote'; 
import HistoryIcon from '@mui/icons-material/History';
import EventRepeatIcon from '@mui/icons-material/EventRepeat'; 
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { Grid } from '@mui/material';
import './PTDetailsModal.scss';

interface PTModalCustomerDetails {
    avatarUrl?: string;
    name: string;
    ptDashboardTitle: string;
    branchName: string;
}

interface PTSessionSummaryData {
    totalScheduled: number;
    completed: number;
    missed: number;
    upcoming: number;
    attendanceRate: number; 
}

interface PTRenewalHistoryEntry {
    id: string;
    date: string;
    status: 'Up-Coming' | 'Pending' | 'Completed' | 'Overdue';
}

interface UpcomingPTSessionData {
    id: string;
    dayDate: string;
    time: string;  
}

interface PTCancellationRateData {
    overallRate: number;
    clientCancellations: { value: number; max: number };
    trainerCancellations: { value: number; max: number };
}

interface PTDetailsModalProps {
    open: boolean;
    onClose: () => void;
    customerDetails?: PTModalCustomerDetails | null;
    sessionSummary?: PTSessionSummaryData | null;
    renewalHistory?: PTRenewalHistoryEntry[];
    upcomingSessions?: UpcomingPTSessionData[];
    cancellationRate?: PTCancellationRateData | null;
}

const mockPTCustomer: PTModalCustomerDetails = {
    avatarUrl: 'https://via.placeholder.com/80',
    name: 'Nithish',
    ptDashboardTitle: 'PT Dashboard',
    branchName: 'Vadavalli',
};

const mockPTSessionSummary: PTSessionSummaryData = {
    totalScheduled: 100,
    completed: 75,
    missed: 10,
    upcoming: 15,
    attendanceRate: 60,
};

const mockPTRenewals: PTRenewalHistoryEntry[] = [
    { id: 'r1', date: 'Jan 11, 2025', status: 'Up-Coming' },
    { id: 'r2', date: 'Jun 11, 2025', status: 'Pending' },
    { id: 'r3', date: 'Jan 11, 2025', status: 'Completed' },
    { id: 'r4', date: 'Jun 11, 2024', status: 'Completed' },
];

const mockUpcomingPTSessions: UpcomingPTSessionData[] = [
    { id: 'us1', dayDate: 'Mon, May 11', time: '11:00 AM' },
    { id: 'us2', dayDate: 'Tue, May 12', time: '11:00 AM' },
    { id: 'us3', dayDate: 'Wed, May 13', time: '11:00 AM' },
    { id: 'us4', dayDate: 'Thu, May 14', time: '11:00 AM' },
];

const mockPTCancellationRate: PTCancellationRateData = {
    overallRate: 14,
    clientCancellations: { value: 20, max: 100 },
    trainerCancellations: { value: 10, max: 100 },
};

const getPTRenewalStatusColor = (status: PTRenewalHistoryEntry['status']): string => {
    switch (status) {
        case 'Completed':
            return '#4CAF50';
        case 'Pending':
            return '#FFC107';
        case 'Up-Coming':
            return '#2196F3';
        case 'Overdue':
            return '#F44336';
        default:
            return '#757575';
    }
};


const PTDetailsModal: React.FC<PTDetailsModalProps> = ({
    open,
    onClose,
    customerDetails = mockPTCustomer,
    sessionSummary = mockPTSessionSummary,
    renewalHistory = mockPTRenewals,
    upcomingSessions = mockUpcomingPTSessions,
    cancellationRate = mockPTCancellationRate,
}) => {
    if (!customerDetails || !sessionSummary || !renewalHistory || !upcomingSessions || !cancellationRate) return null;


    const clientProgressPercentage = (cancellationRate.clientCancellations.value / cancellationRate.clientCancellations.max) * 100;
    const trainerProgressPercentage = (cancellationRate.trainerCancellations.value / cancellationRate.trainerCancellations.max) * 100;
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{ className: 'pt-details-dialog' }}
        >
            <DialogTitle className="pt-details-dialog-title">
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    className="pt-details-close-button"
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent className="pt-details-dialog-content">
                <Box className="customer-info-section">
                    <Avatar
                        src={customerDetails.avatarUrl}
                        alt={customerDetails.name}
                        className="customer-avatar"
                    />
                    <Box className="customer-text-details">
                        <Typography variant="h5" className="customer-name">
                            {customerDetails.name}
                        </Typography>
                        <Typography variant="body1" className="customer-pt-dashboard-title">
                            {customerDetails.ptDashboardTitle}
                        </Typography>
                        <Typography variant="body2" className="customer-branch">
                            Branch : {customerDetails.branchName}
                        </Typography>
                    </Box>
                </Box>

                <Grid container spacing={2.5} className="main-layout-container">
                    <Grid item xs={12} md={5.5} className="left-pane">
                        <Box className="left-pane-inner-box">
                            <Box className="total-sessions-section"> 
                                <Box className="card-header">
                                    <EventNoteIcon className="card-icon" />
                                    <Typography variant="h6" className="card-title">Total Sessions Scheduled</Typography>
                                    <Typography variant="h2" component="p" className="total-scheduled-value">
                                        {sessionSummary.totalScheduled}
                                    </Typography>
                                </Box>
                                <Box className="session-stats-list">
                                    <Box className="session-stat-item">
                                        <Typography className="stat-label">Completed</Typography>
                                        <Typography className="stat-value">{sessionSummary.completed}</Typography>
                                    </Box>
                                    <Box className="session-stat-item">
                                        <Typography className="stat-label">Missed</Typography>
                                        <Typography className="stat-value">{sessionSummary.missed}</Typography>
                                    </Box>
                                    <Box className="session-stat-item">
                                        <Typography className="stat-label">Upcoming</Typography>
                                        <Typography className="stat-value">{sessionSummary.upcoming}</Typography>
                                    </Box>
                                    <Box className="session-stat-item attendance-rate-item">
                                        <Typography className="stat-label">Attendance Rate</Typography>
                                        <Typography className="stat-value">{sessionSummary.attendanceRate}%</Typography>
                                    </Box>
                                </Box>
                            </Box>

                            <Divider orientation="horizontal" className="horizontal-divider-left" />
                            <Box className="renewals-history-section">
                                <Box className="card-header">
                                    <HistoryIcon className="card-icon" />
                                    <Typography variant="h6" className="card-title">Renewals</Typography>
                                </Box>
                                <List dense className="renewals-list">
                                    {renewalHistory.map((renewal) => (
                                        <ListItem key={renewal.id} disablePadding className="renewal-list-item">
                                            <ListItemText primary={renewal.date} className="renewal-date" />
                                            <Typography
                                                variant="body2"
                                                className="renewal-status"
                                                style={{ color: getPTRenewalStatusColor(renewal.status) }}
                                            >
                                                {renewal.status}
                                            </Typography>
                                        </ListItem>
                                    ))}
                                </List>
                            </Box>
                        </Box>
                    </Grid>
                    <Grid item xs={false} md={0.5} sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', alignItems: 'stretch' }}>
                        <Divider
                            orientation="vertical"
                            flexItem
                            className="vertical-divider-main"
                        />
                    </Grid>
                    <Grid item xs={12} md={6} className="right-pane">
                        <Box className="pt-card upcoming-sessions-card">
                            <Box className="card-header">
                                <CalendarTodayIcon className="card-icon" />
                                <Typography variant="h6" className="card-title">Upcoming Sessions</Typography>
                            </Box>
                            <Box className="upcoming-sessions-list-wrapper">
                                <List dense className="upcoming-sessions-list">
                                    {upcomingSessions.map((session) => (
                                        <ListItem key={session.id} disablePadding className="upcoming-session-item">
                                            <Typography className="session-day-date">{session.dayDate}</Typography>
                                            <Typography className="session-time">{session.time}</Typography>
                                        </ListItem>
                                    ))}
                                </List>
                            </Box>
                        </Box>

                        <Box className="pt-card cancellation-rate-card">
                            <Box className="card-header">
                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                    <TrendingDownIcon className="cancellation-card-icon" />
                                    <Typography variant="h6" className="card-title">Session Cancellation Rate</Typography>
                                </Box>
                                <Typography variant="h3" component="p" className="cancellation-percentage">
                                    {cancellationRate.overallRate}%
                                </Typography>
                            </Box>
                            <Box className="cancellation-bars">
                                <Box className="cancellation-bar-item">
                                    <Box className="progress-bar-container-with-value">
                                        <Typography
                                            className="bar-value-on-tip"
                                            sx={{ left: `${clientProgressPercentage}%` }}
                                        >
                                            {cancellationRate.clientCancellations.value}
                                        </Typography>
                                        <LinearProgress
                                            variant="determinate"
                                            value={clientProgressPercentage}
                                            className="cancellation-progress-bar client-bar"
                                        />
                                    </Box>
                                    <Typography className="bar-label">Client</Typography>
                                </Box>
                                <Box className="cancellation-bar-item">
                                    <Box className="progress-bar-container-with-value">
                                        <Typography
                                            className="bar-value-on-tip"
                                            sx={{ left: `${trainerProgressPercentage}%` }}
                                        >
                                            {cancellationRate.trainerCancellations.value}
                                        </Typography>
                                        <LinearProgress
                                            variant="determinate"
                                            value={trainerProgressPercentage}
                                            className="cancellation-progress-bar trainer-bar"
                                        />
                                    </Box>
                                    <Typography className="bar-label">Trainer</Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    );
};

export default PTDetailsModal;