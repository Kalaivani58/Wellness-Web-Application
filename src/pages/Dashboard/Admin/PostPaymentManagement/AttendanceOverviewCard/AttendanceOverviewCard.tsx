import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  ToggleButtonGroup,
  ToggleButton,
  Button,
} from "@mui/material";
import {
  MoreVert as MoreVertIcon,
  Message as MessageIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./AttendanceOverviewCard.scss";

interface AttendanceData {
  overallAverage: number;
  timeline: {
    [timeSlot: string]: {
      [day: string]: 'high' | 'medium' | 'low' | 'none';
    };
  };
}

interface AttendanceOverviewCardProps {
  onSettingsClick?: () => void;
}

const AttendanceOverviewCard: React.FC<AttendanceOverviewCardProps> = ({ 
  onSettingsClick = () => {} 
}) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [attendanceData, setAttendanceData] = useState<AttendanceData>({
    overallAverage: 15,
    timeline: {}
  });
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  
  const mockAttendanceData: AttendanceData = {
    overallAverage: 15,
    timeline: {
      "5-6 AM": { Mon: 'medium', Tue: 'low', Wed: 'medium', Thu: 'low', Fri: 'medium', Sat: 'none', Sun: 'medium' },
      "6-7 AM": { Mon: 'none', Tue: 'medium', Wed: 'low', Thu: 'medium', Fri: 'low', Sat: 'medium', Sun: 'low' },
      "7-8 AM": { Mon: 'medium', Tue: 'none', Wed: 'medium', Thu: 'medium', Fri: 'high', Sat: 'medium', Sun: 'none' },
      "8-9 AM": { Mon: 'none', Tue: 'medium', Wed: 'none', Thu: 'none', Fri: 'none', Sat: 'none', Sun: 'medium' },
      "9-10 AM": { Mon: 'medium', Tue: 'low', Wed: 'medium', Thu: 'medium', Fri: 'medium', Sat: 'medium', Sun: 'medium' },
      "10-11 AM": { Mon: 'medium', Tue: 'none', Wed: 'low', Thu: 'medium', Fri: 'high', Sat: 'high', Sun: 'low' },
      "11-12 PM": { Mon: 'none', Tue: 'none', Wed: 'medium', Thu: 'medium', Fri: 'medium', Sat: 'medium', Sun: 'none' },
      "12-1 PM": { Mon: 'none', Tue: 'medium', Wed: 'none', Thu: 'none', Fri: 'none', Sat: 'none', Sun: 'none' },
      "1-2 PM": { Mon: 'medium', Tue: 'none', Wed: 'medium', Thu: 'medium', Fri: 'high', Sat: 'medium', Sun: 'none' },
      "2-3 PM": { Mon: 'none', Tue: 'medium', Wed: 'none', Thu: 'medium', Fri: 'none', Sat: 'none', Sun: 'medium' },
      "3-4 PM": { Mon: 'medium', Tue: 'none', Wed: 'medium', Thu: 'low', Fri: 'medium', Sat: 'medium', Sun: 'none' },
      "4-5 PM": { Mon: 'medium', Tue: 'medium', Wed: 'medium', Thu: 'none', Fri: 'high', Sat: 'high', Sun: 'medium' },
      "5-6 PM": { Mon: 'none', Tue: 'none', Wed: 'medium', Thu: 'medium', Fri: 'medium', Sat: 'medium', Sun: 'none' },
      "6-7 PM": { Mon: 'none', Tue: 'none', Wed: 'none', Thu: 'none', Fri: 'none', Sat: 'none', Sun: 'none' },
    }
  };

  const timeSlots = [
    "5-6 AM", "6-7 AM", "7-8 AM", "8-9 AM", "9-10 AM", "10-11 AM",
    "11-12 PM", "12-1 PM", "1-2 PM", "2-3 PM", "3-4 PM", "4-5 PM", "5-6 PM", "6-7 PM"
  ];

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ): void => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const getIntensityClass = (intensity: string): string => {
    switch (intensity) {
      case 'high': return 'intensity-high';
      case 'medium': return 'intensity-medium';
      case 'low': return 'intensity-low';
      default: return 'intensity-none';
    }
  };

  useEffect(() => {
    const fetchAttendanceData = (): void => {
      setLoading(true);
      
    
      setTimeout(() => {
        setAttendanceData(mockAttendanceData);
        setLoading(false);
      }, 1000);

     
    };

    fetchAttendanceData();
  }, []);

  const handleToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>): void => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  const handleSettingsClick = (): void => {
    onSettingsClick();
    handleMenuClose();
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  const handleViewMore = (): void => {
    showAlert("View More functionality would be implemented here", "info");
  };

  if (loading) {
    return (
      <Box className="attendance-overview-wrapper">
        <Card className="loading-card">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="attendance-overview-wrapper">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box
        className="blue-line-indicator"
        onMouseEnter={() => setShowMessageIcon(true)}
        onMouseLeave={() => setShowMessageIcon(false)}
        onClick={handleMessageClick}
      >
        {showMessageIcon && <MessageIcon className="message-icon" />}
      </Box>

      <Card className="chart-card attendance-chart">
        <CardContent className="attendance-card-content">
          <Box className="card-header">
            <Box className="title-container">
              <Box className="icon-container">
                <PersonIcon className="attendance-icon" />
              </Box>
              <Typography variant="subtitle1" className="card-title">
                Attendance Overview
              </Typography>
            </Box>

            <Box className="card-controls">
              <ToggleButtonGroup
                exclusive
                size="small"
                value={showPercentage ? "%" : "#"}
                onChange={handleToggleChange}
                className="toggle-group"
              >
                <ToggleButton value="#" aria-label="numbers">
                  #
                </ToggleButton>
                <ToggleButton value="%" aria-label="percentage">
                  %
                </ToggleButton>
              </ToggleButtonGroup>

              <IconButton
                size="small"
                onClick={handleMenuOpen}
                className="menu-button"
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
              >
                <MenuItem onClick={handleSettingsClick}>
                  <Typography variant="body2">Settings</Typography>
                </MenuItem>
              </Menu>
            </Box>
          </Box>

          <Box className="timeline-section">
            <Box className="timeline-header">
              <Typography variant="h6" className="timeline-title">
                Attendance Timeline
              </Typography>
              <Button 
                variant="text" 
                className="view-more-btn"
                onClick={handleViewMore}
              >
                View More
              </Button>
            </Box>

            <Box className="average-container">
              <Typography variant="body2" className="average-label">
                Overall Average : 
              </Typography>
              <Typography variant="body2" className="average-value">
                {attendanceData.overallAverage} entries/hr
              </Typography>
            </Box>

            <Box className="timeline-grid">
          
              <Box className="days-header">
                <Box className="time-slot-placeholder"></Box>
                {days.map((day) => (
                  <Typography key={day} variant="caption" className="day-label">
                    {day}
                  </Typography>
                ))}
              </Box>

             
              <Box className="timeline-rows">
                {timeSlots.map((timeSlot) => (
                  <Box key={timeSlot} className="timeline-row">
                    <Typography variant="caption" className="time-label">
                      {timeSlot}
                    </Typography>
                    {days.map((day) => {
                      const intensity = attendanceData.timeline[timeSlot]?.[day] || 'none';
                      return (
                        <Box
                          key={`${timeSlot}-${day}`}
                          className={`intensity-cell ${getIntensityClass(intensity)}`}
                        />
                      );
                    })}
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AttendanceOverviewCard;