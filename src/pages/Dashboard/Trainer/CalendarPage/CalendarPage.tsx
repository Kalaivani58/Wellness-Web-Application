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
import Grid from "@mui/material/Unstable_Grid2"; // Changed
import { useUserContext } from "../../../../context/UserContext";
import { parseTimeStamp } from "../../../../utils/TimeUtils";
import { StaticDatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import * as API from "../../../../constants/api";
import { apiGet, apiPost } from "../../../../services/ApiServices";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import "./CalendarPage.scss";
import dayjs, { Dayjs } from "dayjs";
import {
  formatTimeFromValues,
  getStartOfDayTimestamp,
} from "../../../../utils/TimeUtils";
import weekday from "dayjs/plugin/weekday";
import { useNavigate } from "react-router-dom";

dayjs.extend(weekday);

const CalendarPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const { roleId, username } = useUserContext();

  const [sessionTypes, setSessionTypes] = useState<
    { id: number; typeName: string }[]
  >([]);

  const navigate = useNavigate();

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
    navigate("/dashboard/trainer-dashboard/create-session", { replace: true });
  };

  const handleDateChange = (date: Dayjs | null) => {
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
      setFilterOptions((prev) => {
        const isSelected = prev.some((item) => item.typeName === option);
        if (isSelected) {
          return prev.filter((item) => item.typeName !== option);
        } else {
          return [...prev, { id: sessionType.id, typeName: option }];
        }
      });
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
    const filteredSessions = filterOptions.map((option) => option.id);

    const requestParams = {
      startDate: startDate,
      endDate: endDate,
      sessionType: filteredSessions,
    };

    apiPost(`${API.getTrainerScheduleApi(roleId)}`, requestParams)
      .then((response) => {
        if (response?.status?.code === 1000) {
          const schedule = response?.data?.schedule || [];
          const formattedTasks = schedule.map((session: any) => ({
            sessionId: session.sessionId,
            sessionName: session.sessionName,
            sessionType: session.sessionType,
            scheduledDate: new Date(session.scheduledDate * 1000).toISOString(),
            sessionStartTime: new Date(
              session.sessionStartTime * 1000
            ).toISOString(),
            sessionEndTime: new Date(
              session.sessionEndTime * 1000
            ).toISOString(),
            totalParticipants: session.totalParticipants,
            maxParticipants: session.maxParticipants,
          }));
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
    if (selectedDate && sessionTypes.length) {
      if (view === "day") {
        setSelectedDate(selectedDate);
        fetchTasks(getStartOfDayTimestamp(dayjs(selectedDate)), null);
      } else if (view === "week") {
        const startDate = dayjs(selectedDate).weekday(0);
        const start = getStartOfDayTimestamp(startDate);
        const end = getStartOfDayTimestamp(dayjs(selectedDate).endOf("week"));
        fetchTasks(start, end);
      }
    }
  }, [selectedDate, view, filterOptions]);

  const renderTasksForDay = (date: Date) => {
    const utcDate = new Date(
      Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        date.getHours(),
        date.getMinutes(),
        date.getSeconds(),
        date.getMilliseconds()
      )
    );
    const filteredTasks = tasks.filter(
      (task) =>
        new Date(task.scheduledDate).toISOString().split("T")[0] ===
        utcDate.toISOString().split("T")[0]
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
          className={`task-box ${sessionTypes
            .find((session) => session.id === task.sessionType)
            ?.typeName.toLowerCase()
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

    const start = dayjs(selectedDate).weekday(0);

    const daysOfWeek = Array.from({ length: 7 }, (_, i) =>
      start.add(i, "day").toDate()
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
          {dayjs(selectedDate).format("ddd, D MMM YYYY")}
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
            {renderTasksForDay(dayjs(selectedDate).toDate())}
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
        <Grid xs={3}>
          <Typography className="user-name">
            <span style={{ fontSize: "25px" }}>👋</span> Hi! {username}
          </Typography>
          <Box>
            <StaticDatePicker
              displayStaticWrapperAs="desktop"
              value={selectedDate}
              onChange={handleDateChange} renderInput={function (): React.ReactElement {
                throw new Error("Function not implemented.");
              } }            />
          </Box>

          <Box className="filter-container">
            <Typography variant="subtitle1" gutterBottom>
              Session Types
            </Typography>
            <Box className="filter-options">
              {sessionTypes.map((option) => (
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
                  label={option.typeName
                    .split(" ")
                    .map(
                      (word) =>
                        word.charAt(0).toUpperCase() +
                        word.slice(1).toLowerCase()
                    )
                    .join(" ")}
                />
              ))}
            </Box>
          </Box>
        </Grid>

        <Grid xs={9} className="calendar-container">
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
              onClick={handleCreateClick}
              sx={{ backgroundColor: "#dc362e" }}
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