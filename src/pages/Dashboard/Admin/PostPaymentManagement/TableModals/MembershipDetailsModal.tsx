import React, { useState, useEffect } from 'react';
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
    Chip,
    Divider,
    CircularProgress,
    Grid
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import HistoryIcon from '@mui/icons-material/History';
import DonutSmallIcon from '@mui/icons-material/DonutSmall';
import BarChartIcon from '@mui/icons-material/BarChart';
import { Gauge } from '@mui/x-charts/Gauge';
import './MembershipDetailsModal.scss';
import { apiGet } from '../../../../../services/ApiServices';
import * as API from '../../../../../constants/api';

// --- INTERFACES ---
interface MembershipModalCustomerDetails {
    avatarUrl?: string;
    name: string;
    memberType: string;
    branchName: string;
}

interface ActivityData {
    lastInteraction: string;
    status: string;
    visitsThisMonth: number;
}

interface RenewalHistoryEntry {
    date: string;
    status: 'Up-Coming' | 'Pending' | 'Completed' | 'Overdue';
}

interface EngagementMetricsData {
    engagementPercent: number;
    status: 'Low' | 'Medium' | 'High';
    totalEvents: number;
    registeredEvents: number;
    attendedEvents: number;
}

interface AttendanceDistributionData {
    attendancePercent: number;
    status: 'Regular' | 'Occasional' | 'Irregular';
    totalCheckins: number;
    missedSessions: number;
}

interface MembershipDetailsModalProps {
    open: boolean;
    onClose: () => void;
    userId: string | null;
    customerDetails: MembershipModalCustomerDetails | null;
    showAlert: (message: string, severity: "error" | "warning" | "info" | "success") => void;
}

const getStatusColor = (status: RenewalHistoryEntry['status']): string => {
    switch (status) {
        case 'Completed': return '#4CAF50';
        case 'Pending': return '#FFC107';
        case 'Up-Coming': return '#2196F3';
        case 'Overdue': return '#F44336';
        default: return '#757575';
    }
};

const MembershipDetailsModal: React.FC<MembershipDetailsModalProps> = ({
    open,
    onClose,
    userId,
    customerDetails,
    showAlert,
}) => {

    const [activity, setActivity] = useState<ActivityData | null>(null);
    const [renewals, setRenewals] = useState<RenewalHistoryEntry[]>([]);
    const [engagement, setEngagement] = useState<EngagementMetricsData | null>(null);
    const [attendance, setAttendance] = useState<AttendanceDistributionData | null>(null);

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && userId) {
            const fetchAllDetails = async () => {
                setLoading(true);
                setActivity(null);
                setRenewals([]);
                setEngagement(null);
                setAttendance(null);

                const [activityRes, renewalsRes, engagementRes, attendanceRes] = await Promise.allSettled([
                    apiGet(API.getMemberActivityApi(userId)),
                    apiGet(API.getRenewalsHistoryApi('17')), // Using static ID '17' for renewals only
                    apiGet(API.getEngagementMetricsApi(userId)),
                    apiGet(API.getAttendanceDistributionApi(userId)),
                ]);

                if (activityRes.status === 'fulfilled' && activityRes.value?.status?.code === 1000) {
                    setActivity(activityRes.value.data);
                } else {
                    showAlert('Failed to load activity data.', 'error');
                }

                if (renewalsRes.status === 'fulfilled' && renewalsRes.value?.status?.code === 1000) {
                    setRenewals(renewalsRes.value.data.renewals);
                } else {
                    showAlert('Failed to load renewals history.', 'error');
                }

                if (engagementRes.status === 'fulfilled' && engagementRes.value?.status?.code === 1000) {
                    setEngagement(engagementRes.value.data);
                } else {
                    showAlert('Failed to load engagement metrics.', 'error');
                }

                if (attendanceRes.status === 'fulfilled' && attendanceRes.value?.status?.code === 1000) {
                    setAttendance(attendanceRes.value.data);
                } else {
                    showAlert('Failed to load attendance data.', 'error');
                }
                setLoading(false);
            };

            fetchAllDetails();
        }
    }, [open, userId, showAlert]);

    if (!customerDetails) return null;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{ className: 'membership-details-dialog' }}
        >
            <DialogTitle className="membership-details-dialog-title">
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    className="membership-details-close-button"
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent className="membership-details-dialog-content">
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '20rem' }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        <Box className="customer-info-section">
                            <Avatar
                                src={customerDetails.avatarUrl}
                                alt={customerDetails.name}
                                className="customer-avatar"
                            >
                                {customerDetails.name.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box className="customer-text-details">
                                <Typography variant="h5" className="customer-name">
                                    {customerDetails.name}
                                </Typography>
                                <Typography variant="body1" className="customer-member-type">
                                    {customerDetails.memberType}
                                </Typography>
                                <Typography variant="body2" className="customer-branch">
                                    Branch : {customerDetails.branchName}
                                </Typography>
                            </Box>
                        </Box>


                        <Grid container spacing={2} className="main-layout-container">
                            <Grid item xs={12} md={5} className="left-pane">
                                <Box className="left-pane-inner-box">
                                    <Box className="activity-tracker-card-left">
                                        <Box className="card-header">
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <TrackChangesIcon className="card-icon" />
                                                <Typography variant="h6" className="card-title">Activity Tracker</Typography>
                                            </Box>
                                            {activity && (
                                                <Box className="activity-item status-item-header">
                                                    <Chip label={activity.status} className={`status-chip ${activity.status.toLowerCase()}`} />
                                                </Box>
                                            )}
                                        </Box>
                                        {activity ? (
                                            <Box className="activity-details">
                                                <Box className="activity-item">
                                                    <Typography variant="body2" className="activity-label">Last Interaction</Typography>
                                                    <Typography variant="h6" className="activity-value">
                                                        {activity.lastInteraction.split(' ')[0]} <span className="days-ago-suffix">Days Ago</span>
                                                    </Typography>
                                                </Box>
                                                <Box className="activity-item">
                                                    <Typography variant="body2" className="activity-label">Total Visits</Typography>
                                                    <Typography variant="h6" className="activity-value">
                                                        {activity.visitsThisMonth} <span className="visits-month-suffix">This Month</span>
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        ) : (
                                            <Typography sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>Data not available</Typography>
                                        )}
                                    </Box>

                                    <Divider orientation="horizontal" className="horizontal-divider-left" />

                                    <Box className="renewals-history-card-left">
                                        <Box className="card-header">
                                            <HistoryIcon className="card-icon" />
                                            <Typography variant="h6" className="card-title">Renewals</Typography>
                                        </Box>
                                        {renewals.length > 0 ? (
                                            <List dense className="renewals-list">
                                                {renewals.map((renewal, index) => (
                                                    <ListItem key={index} disablePadding className="renewal-list-item">
                                                        <ListItemText primary={renewal.date} className="renewal-date" />
                                                        <Typography
                                                            variant="body2"
                                                            className="renewal-status"
                                                            style={{ color: getStatusColor(renewal.status) }}
                                                        >
                                                            {renewal.status}
                                                        </Typography>
                                                    </ListItem>
                                                ))}
                                            </List>
                                        ) : (
                                            <Typography sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>Data not available</Typography>
                                        )}
                                    </Box>
                                </Box>
                            </Grid>

                            <Grid item xs={false} md={1} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'stretch' }}>
                                <Divider
                                    orientation="vertical"
                                    flexItem
                                    className="vertical-divider-main"
                                    sx={{ height: "24rem", width: "0.125rem", background: "linear-gradient(to bottom, transparent, #ccc, transparent)" }}
                                />
                            </Grid>

                            <Grid item xs={12} md={6} className="right-pane">
                                <Box className="metrics-card engagement-metrics-card">
                                    <Box className="card-header-metrics">
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <DonutSmallIcon className="card-icon" />
                                            <Typography variant="h6" className="card-title">Engagement Metrics</Typography>
                                        </Box>
                                        {engagement && (
                                            <Box className="status-box-metrics">
                                                <Chip label={engagement.status} className={`status-chip ${engagement.status.toLowerCase()}`} />
                                            </Box>
                                        )}
                                    </Box>
                                    {engagement ? (
                                        <Box className="engagement-content">
                                            <Box className="engagement-chart-area">
                                                <CircularProgress variant="determinate" value={100} size={110} thickness={5} sx={{ color: '#d4dafa', position: 'absolute', left: 0, top: 0, zIndex: 1 }} />
                                                <CircularProgress variant="determinate" value={engagement.engagementPercent} size={110} thickness={5} sx={{ color: '#7086FD', position: 'relative', zIndex: 2, '& .MuiCircularProgress-circle': { strokeLinecap: 'round' } }} />
                                                <Typography variant="h5" className="engagement-percentage">{engagement.engagementPercent}%</Typography>
                                            </Box>
                                            <Box className="engagement-stats">
                                                <Typography className="stat-grid-label">No. of Events</Typography>
                                                <Typography className="stat-grid-separator">:</Typography>
                                                <Typography className="stat-grid-value">{engagement.totalEvents}</Typography>
                                                <Typography className="stat-grid-label">Events Registered</Typography>
                                                <Typography className="stat-grid-separator">:</Typography>
                                                <Typography className="stat-grid-value">{engagement.registeredEvents}</Typography>
                                                <Typography className="stat-grid-label">Events Attended</Typography>
                                                <Typography className="stat-grid-separator">:</Typography>
                                                <Typography className="stat-grid-value">{engagement.attendedEvents}</Typography>
                                            </Box>
                                        </Box>
                                    ) : (
                                        <Typography sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>Data not available</Typography>
                                    )}
                                </Box>

                                <Box className="metrics-card attendance-distribution-card">
                                    <Box className="card-header-metrics">
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <BarChartIcon className="card-icon" />
                                            <Typography variant="h6" className="card-title">Attendance Distribution</Typography>
                                        </Box>
                                        {attendance && (
                                            <Box className="status-box-metrics">
                                                <Chip label={attendance.status} className={`status-chip ${attendance.status.toLowerCase()}`} />
                                            </Box>
                                        )}
                                    </Box>
                                    {attendance ? (
                                        <Box className="attendance-content">
                                            <Box className="gauge-area">
                                                <Gauge width={180} height={120} value={attendance.attendancePercent} startAngle={-90} endAngle={90} text="" innerRadius="70%" outerRadius="100%" cornerRadius="0%" sx={{ [`& .MuiGauge-valueArc`]: { fill: '#ff7e5f', strokeWidth: 1 }, [`& .MuiGauge-referenceArc`]: { fill: '#ffc107', strokeWidth: 1 } }}>
                                                    <text x="50%" y="75%" textAnchor="middle" dominantBaseline="middle">
                                                        <tspan dy="-0.6em" x="50%" className="gauge-percentage-text">{`${attendance.attendancePercent}%`}</tspan>
                                                        <tspan dy="1.2em" x="50%" className="gauge-label-inner-text">Attendance</tspan>
                                                    </text>
                                                </Gauge>
                                            </Box>
                                            <Box className="attendance-stats">
                                                <Typography className="stat-grid-label">Total Check-ins</Typography>
                                                <Typography className="stat-grid-separator">:</Typography>
                                                <Typography className="stat-grid-value">{attendance.totalCheckins}</Typography>
                                                <Typography className="stat-grid-label">Missed Sessions</Typography>
                                                <Typography className="stat-grid-separator">:</Typography>
                                                <Typography className="stat-grid-value">{attendance.missedSessions}</Typography>
                                            </Box>
                                        </Box>
                                    ) : (
                                        <Typography sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>Data not available</Typography>
                                    )}
                                </Box>
                            </Grid>
                        </Grid>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default MembershipDetailsModal;