import React, { useEffect, useState } from 'react';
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
    CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EventNoteIcon from '@mui/icons-material/EventNote';
import HistoryIcon from '@mui/icons-material/History';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { Grid } from '@mui/material';
import './PTDetailsModal.scss';
import { apiGet } from '../../../../../services/ApiServices';
import * as API from '../../../../../constants/api';
import dayjs from 'dayjs';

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
    userId?: string;
    customerDetails?: PTModalCustomerDetails;
    branchName?: string;
}

const getPTRenewalStatusClass = (status: PTRenewalHistoryEntry['status']): string => {
    switch (status) {
        case 'Completed': return 'status-completed';
        case 'Pending': return 'status-pending';
        case 'Up-Coming': return 'status-up-coming';
        case 'Overdue': return 'status-overdue';
        default: return 'status-default';
    }
};

const PTDetailsModal: React.FC<PTDetailsModalProps> = ({
    open,
    onClose,
    userId,
    customerDetails,
    branchName,
}) => {
    const [sessionSummary, setSessionSummary] = useState<PTSessionSummaryData | null>(null);
    const [renewalHistory, setRenewalHistory] = useState<PTRenewalHistoryEntry[]>([]);
    const [upcomingSessions, setUpcomingSessions] = useState<UpcomingPTSessionData[]>([]);
    const [cancellationRate, setCancellationRate] = useState<PTCancellationRateData | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!open || !userId) return;

        setLoading(true);

        Promise.all([
            apiGet(API.getPtSessionSummaryApi(userId)),
            apiGet(API.getPtUpcomingSessionsApi(userId)),
            apiGet(API.getPtRenewalHistoryApi(userId)),
            apiGet(API.getPtCancellationRateApi(userId))
        ])
            .then(([sessionRes, upcomingRes, renewalRes, cancellationRes]) => {
                if (sessionRes?.status?.code === 1000) {
                    setSessionSummary({
                        totalScheduled: sessionRes.data.totalSessions,
                        completed: sessionRes.data.completed,
                        missed: sessionRes.data.missed,
                        upcoming: sessionRes.data.upcoming,
                        attendanceRate: parseFloat(sessionRes.data.attendanceRate)
                    });
                }

                if (upcomingRes?.status?.code === 1000) {
                    setUpcomingSessions(
                        upcomingRes.data.upcomingSessions.map((s: any, i: number) => ({
                            id: `session-${i}`,
                            dayDate: s.date,
                            time: s.time
                        }))
                    );
                }

                if (renewalRes?.status?.code === 1000) {
                    setRenewalHistory(
                        renewalRes.data.ptRenewals.map((r: any) => ({
                            id: `renewal-${r.date}`,
                            date: dayjs(r.date).format('MMM D, YYYY'),
                            status: r.status
                        }))
                    );
                }

                if (cancellationRes?.status?.code === 1000) {
                    setCancellationRate({
                        overallRate: parseFloat(cancellationRes.data.cancellationRate),
                        clientCancellations: {
                            value: cancellationRes.data.clientCancellations,
                            max: 100
                        },
                        trainerCancellations: {
                            value: cancellationRes.data.trainerCancellations,
                            max: 100
                        }
                    });
                }
            })
            .catch((error) => {
                console.error("Error fetching PT data:", error);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [open, userId]);


    const clientProgressPercentage = cancellationRate ?
        (cancellationRate.clientCancellations.value / cancellationRate.clientCancellations.max) * 100 : 0;
    const trainerProgressPercentage = cancellationRate ?
        (cancellationRate.trainerCancellations.value / cancellationRate.trainerCancellations.max) * 100 : 0;

    if (!customerDetails) return null;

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
                {loading ? (
                    <Box className="loading-box">
                        <CircularProgress size={60} />
                    </Box>
                ) : (
                    <>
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
                                                {sessionSummary?.totalScheduled || 0}
                                            </Typography>
                                        </Box>
                                        <Box className="session-stats-list">
                                            <Box className="session-stat-item">
                                                <Typography className="stat-label">Completed</Typography>
                                                <Typography className="stat-value">{sessionSummary?.completed || 0}</Typography>
                                            </Box>
                                            <Box className="session-stat-item">
                                                <Typography className="stat-label">Missed</Typography>
                                                <Typography className="stat-value">{sessionSummary?.missed || 0}</Typography>
                                            </Box>
                                            <Box className="session-stat-item">
                                                <Typography className="stat-label">Upcoming</Typography>
                                                <Typography className="stat-value">{sessionSummary?.upcoming || 0}</Typography>
                                            </Box>
                                            <Box className="session-stat-item attendance-rate-item">
                                                <Typography className="stat-label">Attendance Rate</Typography>
                                                <Typography className="stat-value">{sessionSummary?.attendanceRate || 0}%</Typography>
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
                                                        className={`renewal-status ${getPTRenewalStatusClass(renewal.status)}`}
                                                    >
                                                        {renewal.status}
                                                    </Typography>
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Box>
                                </Box>
                            </Grid>

                            <Grid item xs={false} md={0.5} className="vertical-divider-container">
                                <Divider orientation="vertical" flexItem className="vertical-divider-main" />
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
                                        <Box className="cancellation-title-group">
                                            <TrendingDownIcon className="cancellation-card-icon" />
                                            <Typography variant="h6" className="card-title">Session Cancellation Rate</Typography>
                                        </Box>
                                        <Typography variant="h3" component="p" className="cancellation-percentage">
                                            {cancellationRate?.overallRate || 0}%
                                        </Typography>
                                    </Box>
                                    <Box className="cancellation-bars">
                                        <Box className="cancellation-bar-item">
                                            <Box className="progress-bar-container-with-value">
                                                <Typography
                                                    className="bar-value-on-tip"
                                                    style={{ left: `${clientProgressPercentage}%` }}
                                                >
                                                    {cancellationRate?.clientCancellations.value || 0}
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
                                                    style={{ left: `${trainerProgressPercentage}%` }}
                                                >
                                                    {cancellationRate?.trainerCancellations.value || 0}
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
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default PTDetailsModal;