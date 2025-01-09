import React, { useState, useEffect } from "react";
import {
  Box,
  Checkbox,
  FormControlLabel,
  Typography,
  Button,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useUserContext } from "../../../../context/UserContext";
import { parseTimeStamp } from "../../../../utils/TimeUtils";
import { StaticDatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import * as API from "../../../../constants/Api";
import { apiGet } from "../../../../services/ApiServices";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import "./CalendarPage.scss";
import { ActiveContent } from "../../../../enums/ActiveContent";
import { startOfWeek, endOfWeek } from "date-fns";
import { formatTimeFromValues } from "../../../../utils/TimeUtils";

interface CalendarPageProps {
  setActiveContent: (content: ActiveContent) => void;
}

const CalendarPage: React.FC<CalendarPageProps> = ({ setActiveContent }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const { userId } = useUserContext();

  const [sessionTypes, setSessionTypes] = useState<
    { id: number; typeName: string }[]
  >([]);

  const [filterOptions, setFilterOptions] = useState<
    { id: number; typeName: string }[]
  >([]);
  const [view, setView] = useState<"day" | "week">("day");
  const [tasks, setTasks] = useState<any[]>([]);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleCreateClick = () => {
    setActiveContent(ActiveContent.CREATE_SESSION);
  };

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
  };

  const sessionColors: Record<string, string> = {
    "PERSONAL TRAINING": "#6babce",
    YOGA: "#88e6c3",
    HIIT: "#fa9c9f",
    ZUMBA: "#fde748",
  };

  const getCheckboxColor = (option: string): string => {
    return sessionColors[option] || "#1976d2";
  };

  const handleFilterChange = (option: string) => {
    const sessionType = sessionTypes.find((item) => item.typeName === option);
  
    if (sessionType) {
      setFilterOptions((prev) =>
        prev.some((item) => item.typeName === option)
          ? prev.filter((item) => item.typeName !== option)
          : [...prev, { id: sessionType.id, typeName: option }] 
      );
    }
  };
  
  

  useEffect(() => {
    fetchSessionTypes();
  }, []);

  const fetchSessionTypes = () => {
    apiGet(API.GET_SESSION_TYPES)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const sessionTypes: { id: number; typeName: string }[] =
            response?.data?.session_types || [];

          if (sessionTypes.length > 0) {
            setFilterOptions(
              sessionTypes.map((sessionType) => ({
                id: sessionType.id,
                typeName: sessionType.typeName,
              }))
            );
            setSessionTypes(
              sessionTypes.map((sessionType) => ({
                id: sessionType.id,
                typeName: sessionType.typeName,
              }))
            );
          } else {
            setFilterOptions([]);
            setSessionTypes([]);
            showAlert("No session types found.", "info");
          }
        } else {
          showAlert(
            message || "An unknown error occurred. Please try again later.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert(
          "Failed to fetch session types. Please check your connection.",
          "error"
        );
      });
  };

  const fetchTasks = (startDate: number, endDate: number | null) => {
    const sessionTypes = filterOptions
    .map((option) => option.id);
  

    const requestParams = {
      startDate: startDate,
      endDate:endDate,
      sessionType: sessionTypes,
    };
    console.log(requestParams);


    apiGet(`${API.getTrainerScheduleApi(userId)}`, requestParams)
      .then((response) => {
        if (response?.status?.code === 1000) {
          const schedule = response?.data?.schedule || [];
          const formattedTasks = schedule.map((session: any) => ({
            sessionId: session.sessionId,
            sessionName: session.sessionName,
            sessionType: session.sessionType,
            scheduledDate: session.scheduledDate,
            sessionStartTime: session.sessionStartTime,
            sessionEndTime: session.sessionEndTime,
            totalParticipants: session.totalParticipants,
            maxParticipants: session.maxParticipants,
          }));
          console.log(formattedTasks);
          setTasks(formattedTasks);
        } else {
          if (response?.status?.code === 2005) {
            return;
          } else {
            showAlert(
              response?.status?.message || "Failed to fetch tasks",
              "error"
            );
          }
        }
      })
      .catch(() => {
        showAlert("Failed to fetch tasks", "error");
      });
  };

  useEffect(() => {
    if (selectedDate) {
      if (view === "day") {
        setSelectedDate(selectedDate);
        fetchTasks(Math.floor(new Date(selectedDate).getTime() / 1000), null);
      } else if (view === "week") {
        const startDate = startOfWeek(selectedDate);
        const start = Math.floor(new Date(startDate).getTime() / 1000);
        const end = Math.floor(new Date(endOfWeek(startDate)).getTime() / 1000);
        fetchTasks(start, end);
      }
    }
  }, [selectedDate, view, filterOptions]);

  const renderTasksForDay = (date: Date) => {
    const filteredTasks = tasks.filter(
      (task) =>
        new Date(task.scheduledDate).toDateString() === date.toDateString()
    );

    const TaskDetails: React.FC<{
      sessionName: string;
      startTime: string;
      endTime: string;
      view: string;
    }> = ({ sessionName, startTime, endTime, view }) => {
      const nameFontSize = view === "week" ? "0.8rem" : "1.05rem";
      const timeFontSize = view === "week" ? "0.7rem" : "0.8rem";
      return (
        <div className="task-detail-box">
          <div style={{ fontSize: nameFontSize, fontWeight: "bold" }}>
            {sessionName}
          </div>
          <div style={{ fontSize: timeFontSize, fontWeight: "200px" }}>
            {startTime} - {endTime}
          </div>
        </div>
      );
    };

    return filteredTasks.map((task, index) => {
      const [startHours, startMinutes] = parseTimeStamp(task.sessionStartTime);
      const [endHours, endMinutes] = parseTimeStamp(task.sessionEndTime);

      const startOffset = startHours * 60 + startMinutes;
      const endOffset = endHours * 60 + endMinutes;
      const height = endOffset - startOffset - 2;

      const startTime = formatTimeFromValues(startHours, startMinutes);
      const endTime = formatTimeFromValues(endHours, endMinutes);

      return (
        <Box
          key={index}
          className={`task-box ${task.sessionType
            .toLowerCase()
            .trim()
            .replace(" ", "-")}`}
          sx={{
            top: `${startOffset}px`,
            height: `${height}px`,
          }}
        >
          <TaskDetails
            sessionName={task.sessionName}
            startTime={startTime}
            endTime={endTime}
            view={view}
          />
        </Box>
      );
    });
  };

  const renderWeekView = () => {
    if (!selectedDate) return null;

    const start = startOfWeek(new Date(selectedDate));
    const daysOfWeek = Array.from(
      { length: 7 },
      (_, i) =>
        new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    );

    const hours = Array.from({ length: 24 }, (_, i) => {
      const hour = i % 12 || 12;
      const meridiem = i < 12 ? "AM" : "PM";
      return `${hour} ${meridiem}`;
    });

    return (
      <Box className="calendar-grid-container week-calendar-grid">
        <Box className="time-header">Time</Box>

        {daysOfWeek.map((day, index) => (
          <Box
            key={day.toISOString()}
            sx={{
              gridColumn: `${index + 2} / span 1`,
            }}
            className="date-header"
          >
            {day.toLocaleDateString(undefined, {
              weekday: "short",
              day: "numeric",
            })}
          </Box>
        ))}

        {hours.map((hour, index) => (
          <Box
            key={`time-${index}`}
            sx={{
              gridRow: `${index + 2} / span 1`,
            }}
            className="time-item"
          >
            {hour}
          </Box>
        ))}

        {daysOfWeek.map((day, dayIndex) => (
          <Box
            key={`tasks-${day.toISOString()}`}
            sx={{
              gridColumn: `${dayIndex + 2} / span 1`,
              borderRight: dayIndex === 6 ? "1px solid #adadad" : "none",
            }}
            className="task-column"
          >
            {Array.from({ length: 24 }).map((_, rowIndex) => (
              <Box key={`row-${rowIndex}`} className="task-row" />
            ))}

            <Box className="task-overlay">{renderTasksForDay(day)}</Box>
          </Box>
        ))}
      </Box>
    );
  };

  const renderDayView = () => {
    if (!selectedDate) return null;

    const hours = Array.from({ length: 24 }, (_, i) => {
      const hour = i % 12 || 12;
      const meridiem = i < 12 ? "AM" : "PM";
      return `${hour} ${meridiem}`;
    });

    return (
      <Box className="calendar-grid-container day-calendar-grid">
        <Box className="time-header">Time</Box>

        <Box className="date-header" sx={{ gridColumn: "2/span 1" }}>
          {new Date(selectedDate).toLocaleDateString(undefined, {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </Box>

        {hours.map((hour, index) => (
          <Box
            key={`time-${index}`}
            sx={{
              gridRow: `${index + 2} / span 1`,
            }}
            className="time-item"
          >
            {hour}
          </Box>
        ))}

        <Box
          className="task-column"
          sx={{ gridColumn: "2/ span 1", borderRight: "1px solid  #adadad" }}
        >
          {Array.from({ length: 24 }).map((_, rowIndex) => (
            <Box key={`row-${rowIndex}`} className="task-row" />
          ))}

          <Box className="task-overlay">
            {renderTasksForDay(new Date(selectedDate))}
          </Box>
        </Box>
      </Box>
    );
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Grid container spacing={5} className="schedule-container">
        <Grid size={{ xs: 3 }}>
          <Box>
            <StaticDatePicker
              displayStaticWrapperAs="desktop"
              value={selectedDate}
              onChange={handleDateChange}
            />
          </Box>

          {/* <Box className="filter-container">
            <Typography variant="subtitle1" gutterBottom>
              Session Types
            </Typography>
            <Box className="filter-options">
              {["Personal Training", "Yoga", "HIIT", "Zumba"].map((option) => (
                <FormControlLabel
                  key={option}
                  control={
                    <Checkbox
                      checked={filterOptions.includes(option)}
                      onChange={() => handleFilterChange(option)}
                      sx={{
                        "&.Mui-checked": {
                          color: getCheckboxColor(option),
                          backgroundColor: "transparent",
                        },
                        "&:hover": {
                          "& .MuiSvgIcon-root": {
                            boxShadow: `0 0 0.5rem ${getCheckboxColor(option)}`,
                            borderRadius: "0.25rem",
                          },
                        },
                      }}
                    />
                  }
                  label={option}
                />
              ))}
            </Box>
          </Box> */}

          <Box className="filter-container">
            <Typography variant="subtitle1" gutterBottom>
              Session Types
            </Typography>
            <Box className="filter-options">
              {filterOptions.map((option) => (
                <FormControlLabel
                  key={option.id} 
                  control={
                    <Checkbox
                      checked={filterOptions.some(
                        (item) => item.typeName === option.typeName
                      )}
                      onChange={() => handleFilterChange(option.typeName)} 
                      sx={{
                        "&.Mui-checked": {
                          color: getCheckboxColor(option.typeName),
                          backgroundColor: "transparent",
                        },
                        "&:hover": {
                          "& .MuiSvgIcon-root": {
                            boxShadow: `0 0 0.5rem ${getCheckboxColor(
                              option.typeName
                            )}`,
                            borderRadius: "0.25rem",
                          },
                        },
                      }}
                    />
                  }
                  label={option.typeName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')} 
                />
              ))}
            </Box>
          </Box>
        </Grid>

        <Grid size={{ xs: 9 }} className="calendar-container">
          <Box className="toggle-button-group">
            <ToggleButtonGroup
              value={view}
              exclusive
              onChange={(_, newView) => newView && setView(newView)}
              size="small"
              aria-label="view selection"
              className="toggle-button-container"
            >
              <ToggleButton value="day" aria-label="day view">
                Day
              </ToggleButton>
              <ToggleButton value="week" aria-label="week view">
                Week
              </ToggleButton>
            </ToggleButtonGroup>

            <Button
              variant="contained"
              color="secondary"
              onClick={handleCreateClick}
            >
              Create
            </Button>
          </Box>

          {view === "day" ? renderDayView() : renderWeekView()}
        </Grid>
      </Grid>
    </LocalizationProvider>
  );
};

export default CalendarPage;
