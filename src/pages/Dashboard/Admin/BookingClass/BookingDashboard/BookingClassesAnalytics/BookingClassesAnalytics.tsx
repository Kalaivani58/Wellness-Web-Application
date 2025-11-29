import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  IconButton,
  Avatar,
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import bookingclass from '../../../../../../assets/media/gif/bookingclass.gif';

import './BookingClassesAnalytics.scss';

const StatItem: React.FC<{
  icon: React.ReactElement;
  label: string;
  value: string;
  iconColor: string;
  iconBgColor: string;
  action?: React.ReactElement;
}> = ({ icon, label, value, iconColor, iconBgColor, action }) => (
  <Box
    className="stat-item"
    style={
      {
        '--icon-bg-color': iconBgColor,
        '--icon-color': iconColor,
      } as React.CSSProperties
    }
  >
    <Avatar className="stat-icon">{icon}</Avatar>
    <Box className="stat-text">
      <Box className="stat-label">{label}</Box>
      <Box className="stat-value-container">
        <Box className="stat-value">{value}</Box>
        {action && <Box className="stat-action">{action}</Box>}
      </Box>
    </Box>
  </Box>
);

const BookingClassesAnalytics: React.FC = () => {
  const totalClasses = 1200;
  const totalCompleted = 1150;
  const totalCancelled = 50;

  return (
    <Card className="booking-analytics-card">
      <CardHeader
        avatar={
          <Box className="icon-bookingclass-action">
            <img
              src={bookingclass}
              alt="Booking Class"
              className="gif-bookingclass-action"
            />
          </Box>
        }
        action={<IconButton aria-label="settings"></IconButton>}
        title={<span className="card-header-title">Booking Classes</span>}
      />
      <CardContent>
        <Box className="main-layout-container">
          <Box className="stats-container">
            <StatItem
              icon={<CalendarTodayIcon />}
              label="Total Classes"
              value={totalClasses.toLocaleString()}
              iconColor="#3B82F6"
              iconBgColor="#DBEAFE"
            />
            <Box className="inner-stats-container">
              <Box className="inner-stat-item">
                <StatItem
                  icon={<CheckCircleIcon />}
                  label="Classes Completed"
                  value={totalCompleted.toLocaleString()}
                  iconColor="#10B981"
                  iconBgColor="#D1FAE5"
                />
              </Box>
              <Box className="inner-stat-item">
                <StatItem
                  icon={<CancelIcon />}
                  label="Classes Cancelled"
                  value={totalCancelled.toLocaleString()}
                  iconColor="#EF4444"
                  iconBgColor="#FEE2E2"
                />
              </Box>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default BookingClassesAnalytics;