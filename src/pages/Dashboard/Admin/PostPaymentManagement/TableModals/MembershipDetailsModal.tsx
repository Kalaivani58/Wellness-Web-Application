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
    Chip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import TrackChangesIcon from '@mui/icons-material/TrackChanges'; 
import HistoryIcon from '@mui/icons-material/History'; 
import DonutSmallIcon from '@mui/icons-material/DonutSmall'; 
import BarChartIcon from '@mui/icons-material/BarChart'; 
import { Divider, CircularProgress, Grid } from '@mui/material';
import { Gauge } from '@mui/x-charts/Gauge'; 
import './MembershipDetailsModal.scss';

interface MembershipModalCustomerDetails {
    avatarUrl?: string;
    name: string;
    memberType: string;
    branchName: string;
}

interface EngagementMetricsData {
    percentage: number;
    status: 'Low' | 'Medium' | 'High';
    noOfEvents: number;
    eventsRegistered: number;
    eventsAttended: number;
}

interface AttendanceDistributionData {
    status: 'Regular' | 'Occasional' | 'Irregular';
    totalAttendancePercentage: number;
    totalCheckIns: number;
    missedSessions: number;
}

interface ActivityData {
    lastInteraction: string;
    status: string; 
    visitsThisMonth: number;
}

interface RenewalHistoryEntry {
    id: string;
    date: string; 
    status: 'Up-Coming' | 'Pending' | 'Completed' | 'Overdue'; 
}

interface MembershipDetailsModalProps {
    open: boolean;
    onClose: () => void;
    customerDetails?: MembershipModalCustomerDetails | null;
    activityData?: ActivityData | null;
    renewalHistory?: RenewalHistoryEntry[];
    engagementMetrics?: EngagementMetricsData | null;
    attendanceDistribution?: AttendanceDistributionData | null;
}

const mockCustomer: MembershipModalCustomerDetails = {
    avatarUrl: 'https://via.placeholder.com/80',
    name: 'Nithish',
    memberType: 'Standard Member',
    branchName: 'Vadavalli',
};

const mockActivity: ActivityData = {
    lastInteraction: '6',
    status: 'Active',
    visitsThisMonth: 16,
};

const mockEngagementMetrics: EngagementMetricsData = {
    percentage: 60,
    status: 'Medium',
    noOfEvents: 10,
    eventsRegistered: 9,
    eventsAttended: 6,
};

const mockAttendanceDistribution: AttendanceDistributionData = {
    status: 'Irregular',
    totalAttendancePercentage: 60,
    totalCheckIns: 10,
    missedSessions: 9,
};

const mockRenewals: RenewalHistoryEntry[] = [
    { id: '1', date: 'Jan 11, 2025', status: 'Up-Coming' },
    { id: '2', date: 'Jun 11, 2025', status: 'Pending' }, 
    { id: '3', date: 'Jan 11, 2025', status: 'Completed' },
    { id: '4', date: 'Jun 11, 2024', status: 'Completed' },
    { id: '5', date: 'Jan 11, 2024', status: 'Completed' },
    { id: '6', date: 'Jun 11, 2023', status: 'Overdue' },
];

const getStatusColor = (status: RenewalHistoryEntry['status']): string => {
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

const getEngagementStatusColor = (status: EngagementMetricsData['status']): string => {
    switch (status) {
        case 'High': return '#4CAF50'; 
        case 'Medium': return '#FFC107'; 
        case 'Low': return '#F44336'; 
        default: return '#757575';
    }
};
const getAttendanceStatusColor = (status: AttendanceDistributionData['status']): string => {
    switch (status) {
        case 'Regular': return '#4CAF50'; 
        case 'Occasional': return '#FFC107'; 
        case 'Irregular': return '#F44336';
        default: return '#757575';
    }
};


const MembershipDetailsModal: React.FC<MembershipDetailsModalProps> = ({
    open,
    onClose,
    customerDetails = mockCustomer,
    activityData = mockActivity,
    renewalHistory = mockRenewals,
    engagementMetrics = mockEngagementMetrics,
    attendanceDistribution = mockAttendanceDistribution,
}) => {
    if (!customerDetails || !activityData || !engagementMetrics || !attendanceDistribution) return null;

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

                                    <Box className="activity-item status-item-header">
                                        <Chip label={activityData.status} className={`status-chip ${activityData.status.toLowerCase()}`} />
                                    </Box>
                                </Box>
                                <Box className="activity-details">
                                    <Box className="activity-item">
                                        <Typography variant="body2" className="activity-label">Last Interaction</Typography>
                                        <Typography variant="h6" className="activity-value">
                                            {activityData.lastInteraction} <span className="days-ago-suffix">Days Ago</span>
                                        </Typography>
                                    </Box>
                                    <Box className="activity-item">
                                        <Typography variant="body2" className="activity-label">Total Visits</Typography>
                                        <Typography variant="h6" className="activity-value">
                                            {activityData.visitsThisMonth} <span className="visits-month-suffix">This Month</span>
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>

                            <Divider orientation="horizontal" className="horizontal-divider-left" />
                            <Box className="renewals-history-card-left">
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
                                                style={{ color: getStatusColor(renewal.status) }}
                                            >
                                                {renewal.status}
                                            </Typography>
                                        </ListItem>
                                    ))}
                                </List>
                            </Box>
                        </Box>
                    </Grid>

                    <Grid item xs={false} md={1} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'stretch' }}>
                        <Divider
                            orientation="vertical"
                            flexItem
                            className="vertical-divider-main"
                            sx={{
                                height: "24rem",
                                width: "0.125rem",
                                background:
                                    "linear-gradient(to bottom, transparent, #ccc, transparent)",
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} md={6} className="right-pane">
                        <Box className="metrics-card engagement-metrics-card">
                            <Box className="card-header-metrics">
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <DonutSmallIcon className="card-icon" />
                                    <Typography variant="h6" className="card-title">Engagement Metrics</Typography>
                                </Box>
                                <Box className="status-box-metrics">
                                    <Chip
                                        label={engagementMetrics.status}
                                        className={`status-chip ${engagementMetrics.status.toLowerCase()}`}
                                    />
                                </Box>
                            </Box>
                            <Box className="engagement-content">
                                <Box className="engagement-chart-area">
                                    <CircularProgress
                                        variant="determinate"
                                        value={100}
                                        size={110}
                                        thickness={5}
                                        sx={{
                                            color: '#d4dafa',
                                            position: 'absolute',
                                            left: 0,
                                            top: 0,
                                            zIndex: 1,
                                        }}
                                    />
                                    <CircularProgress
                                        variant="determinate"
                                        value={engagementMetrics.percentage}
                                        size={110}
                                        thickness={5}
                                        sx={{
                                            color: '#7086FD',
                                            position: 'relative',
                                            zIndex: 2,
                                            '& .MuiCircularProgress-circle': {
                                                strokeLinecap: 'round',
                                            }
                                        }}
                                    />
                                    <Typography variant="h5" className="engagement-percentage">
                                        {engagementMetrics.percentage}%
                                    </Typography>
                                </Box>
                                <Box className="engagement-stats">
                                    <Typography className="stat-grid-label">No. of Events</Typography>
                                    <Typography className="stat-grid-separator">:</Typography>
                                    <Typography className="stat-grid-value">{engagementMetrics.noOfEvents}</Typography>

                                    <Typography className="stat-grid-label">Events Registered</Typography>
                                    <Typography className="stat-grid-separator">:</Typography>
                                    <Typography className="stat-grid-value">{engagementMetrics.eventsRegistered}</Typography>

                                    <Typography className="stat-grid-label">Events Attended</Typography>
                                    <Typography className="stat-grid-separator">:</Typography>
                                    <Typography className="stat-grid-value">{engagementMetrics.eventsAttended}</Typography>
                                </Box>
                            </Box>
                        </Box>

                        <Box className="metrics-card attendance-distribution-card">
                            <Box className="card-header-metrics">
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <BarChartIcon className="card-icon" />
                                    <Typography variant="h6" className="card-title">Attendance Distribution</Typography>
                                </Box>
                                <Box className="status-box-metrics">
                                    <Chip
                                        label={attendanceDistribution.status}
                                        className={`status-chip ${attendanceDistribution.status.toLowerCase()}`}
                                    />
                                </Box>
                            </Box>
                            <Box className="attendance-content">
                                <Box className="gauge-area">
                                    <Gauge
                                        width={180}
                                        height={120} 
                                        value={attendanceDistribution.totalAttendancePercentage}
                                        startAngle={-90}
                                        endAngle={90}
                                        text=""
                                        innerRadius="70%"
                                        outerRadius="100%"
                                        cornerRadius="0%"
                                        sx={{
                                            [`& .MuiGauge-valueArc`]: {
                                                fill: '#ff7e5f',
                                                strokeWidth: 1,

                                            },
                                            [`& .MuiGauge-referenceArc`]: {
                                                fill: '#ffc107',
                                                strokeWidth: 1
                                            },
                                        }}
                                    >
                                        
                                        <text x="50%" y="75%" textAnchor="middle" dominantBaseline="middle">
                                            <tspan
                                                dy="-0.6em"
                                                x="50%"
                                                className="gauge-percentage-text"
                                            >
                                                {`${attendanceDistribution.totalAttendancePercentage}%`}
                                            </tspan>
                                            <tspan
                                                dy="1.2em"
                                                x="50%"
                                                className="gauge-label-inner-text"
                                            >
                                                Attendance
                                            </tspan>
                                        </text>
                                    </Gauge>
                                </Box>

                                <Box className="attendance-stats">
                                    <Typography className="stat-grid-label">Total Check-ins</Typography>
                                    <Typography className="stat-grid-separator">:</Typography>
                                    <Typography className="stat-grid-value">{attendanceDistribution.totalCheckIns}</Typography>

                                    <Typography className="stat-grid-label">Missed Sessions</Typography>
                                    <Typography className="stat-grid-separator">:</Typography>
                                    <Typography className="stat-grid-value">{attendanceDistribution.missedSessions}</Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    );
};

export default MembershipDetailsModal;