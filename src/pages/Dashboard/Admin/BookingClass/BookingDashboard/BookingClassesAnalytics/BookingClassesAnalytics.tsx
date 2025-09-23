import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  Typography,
  IconButton,
  Avatar,
  Link,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
} from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import CloseIcon from '@mui/icons-material/Close';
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
    style={{ '--icon-bg-color': iconBgColor, '--icon-color': iconColor }}
  >
    <Avatar className="stat-icon">{icon}</Avatar>
    <Box className="stat-text">
      <Typography variant="body2" className="stat-label">
        {label}
      </Typography>
      <Typography variant="h6" className="stat-value">
        {value}
      </Typography>
    </Box>
    {action && <Box className="stat-action-container">{action}</Box>}
  </Box>
);

const OccupancyMeter: React.FC<{ percentage: number }> = ({ percentage }) => {
  const strokeWidth = 10;
  const radius = 50;
  const circumference = 2 * Math.PI * (radius - strokeWidth / 2);
  const offset = circumference - (percentage / 100) * circumference;
  const startAngle = 105;
  const rotationAngle = (percentage / 100) * 800 + startAngle;

  return (
    <Box className="occupancy-meter-container">
      <svg className="occupancy-meter" viewBox="0 0 120 120">
        <circle className="meter-track" cx="60" cy="60" r={radius} strokeWidth={strokeWidth} />
        <circle
          className="meter-progress"
          cx="60"
          cy="60"
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(${startAngle} 60 60)`}
        />
        <g transform={`rotate(${rotationAngle} 60 60)`}>
          <polygon className="meter-needle-left" points="60,24 57,60 60,60" />
          <polygon className="meter-needle-right" points="60,24 63,60 60,60" />
          <circle className="meter-value-node" cx="60" cy="22" r="5" />
        </g>
        <circle className="meter-pivot" cx="60" cy="60" r="8" />
        <circle className="meter-pivot-inner" cx="60" cy="60" r="4" />
      </svg>
      <Box className="occupancy-text">
        <Typography variant="body2" className="occupancy-label">
          Class Occupancy (%)
        </Typography>
        <Typography variant="h5" className="occupancy-value">
          {percentage}%
        </Typography>
      </Box>
    </Box>
  );
};

const CancellationReasonModal: React.FC<{ open: boolean; handleClose: () => void }> = ({ open, handleClose }) => {
  const cancellationData = [
    { sNo: 1, className: 'Morning Yoga', scheduledDate: '28/07/2025', cancelledOn: '29/07/2025', cancelledBy: 'MD', reason: 'Trainer Unavailable', refund: 'Refunded' },
    { sNo: 2, className: 'Zumba Energy', scheduledDate: '28/07/2025', cancelledOn: '29/07/2025', cancelledBy: 'MD', reason: 'Minimum Bookings Not Met', refund: 'N/A' },
  ];

  const tableHeaders = ["S.No", "Class Name", "Scheduled Date", "Cancelled On", "Cancelled By", "Reason", "Refund"];
  const darkColumns = ["S.No", "Scheduled Date", "Cancelled By", "Refund"];

  return (
    <Modal open={open} onClose={handleClose}>
      <Box className="cancellation-reason-modal-container">
        <Card className="modal-card-bookingclass">
          <Box className="modal-header-bookingclass">
            <Typography variant="h6" component="h2" className="modal-title-bookingclass">
              Reason
            </Typography>
            <IconButton onClick={handleClose} className="modal-close-button-bookingclass">
              <CloseIcon />
            </IconButton>
          </Box>
          <Box className="modal-card-content-bookingclass">
            <Card className="reason-table-card">
              <TableContainer>
                <Table className="reason-modal-table">
                  <TableHead>
                    <TableRow>
                      {tableHeaders.map(header => (
                        <TableCell key={header} className={darkColumns.includes(header) ? 'dark-column' : ''}>
                          {header}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cancellationData.map((row) => (
                      <TableRow key={row.sNo}>
                        <TableCell className="dark-column">{row.sNo}</TableCell>
                        <TableCell>{row.className}</TableCell>
                        <TableCell className="dark-column">{row.scheduledDate}</TableCell>
                        <TableCell>{row.cancelledOn}</TableCell>
                        <TableCell className="dark-column">{row.cancelledBy}</TableCell>
                        <TableCell>{row.reason}</TableCell>
                        <TableCell className="dark-column">{row.refund}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Box>
          <Box className="modal-footer-pro">
            <Button variant="outlined" onClick={handleClose} className="cancel-btn-bk">
              Cancel
            </Button>
          </Box>
        </Card>
      </Box>
    </Modal>
  );
};

const BookingClassesAnalytics: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const totalScheduled = 12500;
  const totalCompleted = 1220;
  const totalCancelled = 300;
  const occupancyPercentage = totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  return (
    <>
      <Card className="booking-analytics-card">
        <CardHeader
          avatar={
            <Box className="icon-bookingclass-action">
              <img src={bookingclass} alt="bookingclass icon" className="gif-bookingclass-action" />
            </Box>
          }
          title={<Typography variant="h6" className="card-header-title">Booking Classes Analytics</Typography>}
          // action=
          // {
          // <IconButton aria-label="settings"><MoreVertIcon /></IconButton>
          //    may be used in the future}
        />
        <CardContent>
          <Box className="main-layout-container">
            <Box className="layout-item">
              <Box className="stats-container">
                <StatItem
                  icon={<CalendarTodayIcon />}
                  label="Total Classes Scheduled"
                  value={totalScheduled.toLocaleString()}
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
                      action={
                        <Link component="button" variant="body2" className="reason-link" onClick={handleOpenModal}>
                          Reason
                        </Link>
                      }
                    />
                  </Box>
                </Box>
              </Box>
            </Box>
            <Box className="layout-item">
              <OccupancyMeter percentage={occupancyPercentage} />
            </Box>
          </Box>
        </CardContent>
      </Card>
      <CancellationReasonModal open={isModalOpen} handleClose={handleCloseModal} />
    </>
  );
};

export default BookingClassesAnalytics;
