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
import { StaticDatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { useNavigate } from "react-router-dom";
import * as API from "../../../../constants/Api";
import { apiGet } from "../../../../services/ApiServices";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import "./CalendarPage.scss";

const CalendarPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [filterOptions, setFilterOptions] = useState<string[]>([
    "Personal Training",
    "Yoga",
    "HIIT",
    "Zumba",
  ]);
  const [view, setView] = useState<"day" | "week">("day");
  const [tasks, setTasks] = useState<any[]>([]);
  const navigate = useNavigate();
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
    navigate("/dashboard/trainer-dashboard/create-session");
  };

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
  };

  const getCheckboxColor = (option: string) => {
    switch (option.toLowerCase()) {
      case "personal training":
        return "#6babce";
      case "yoga":
        return "#88e6c3";
      case "hiit":
        return "#fa9c9f";
      case "zumba":
        return "#fde748";
      default:
        return "#1976d2";
    }
  };

  const handleFilterChange = (option: string) => {
    setFilterOptions((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  };

  const startOfWeek = (date: Date): Date => {
    const day = date.getDay();
    const diff = date.getDate() - day;
    const start = new Date(date);
    start.setDate(diff);
    return start;
  };

  const endOfWeek = (date: Date): Date => {
    const start = date;
    return new Date(start.setDate(start.getDate() + 6));
  };

  const fetchTasks = async (startDate: string, endDate?: string) => {
    // const requestData = {
    //   startDate,
    //   endDate: endDate || "",
    //   sessionType: filterOptions.join(","),
    // };

    // apiGet(API.GET_TRAINER_SCHEDULE, requestData)
    //   .then((response) => {
    //     const tasks = response?.data?.tasks || [];

    //     if (tasks && tasks.length > 0) {
    //       const formattedTasks = tasks.map((task: any) => ({
    //         sessionId: task.sessionId,
    //         sessionName: task.sessionName,
    //         sessionType: task.sessionType,
    //         scheduledDate: task.scheduledDate,
    //         sessionStartTime: task.sessionStartTime,
    //         sessionEndTime: task.sessionEndTime,
    //       }));

    //       setTasks(formattedTasks);
    //     } else {
    //       setTasks([]);
    //     }
    //   })
    //   .catch((error) => {
    //     console.error("Error fetching tasks:", error);
    //     showAlert("Failed to fetch tasks", "error");
    //   });

    const sampleTasks = [
      {
        sessionId: "1",
        sessionName: "Morning Yoga",
        sessionType: "Yoga",
        scheduledDate: "2024-12-10",
        sessionStartTime: "2024-12-10T06:00:00Z",
        sessionEndTime: "2024-12-10T07:00:00Z",
      },
      {
        sessionId: "2",
        sessionName: "Personal Training",
        sessionType: "Personal Training",
        scheduledDate: "2024-12-10",
        sessionStartTime: "2024-12-10T08:00:00Z",
        sessionEndTime: "2024-12-10T09:30:00Z",
      },
      {
        sessionId: "3",
        sessionName: "HIIT Workout",
        sessionType: "HIIT",
        scheduledDate: "2024-12-10",
        sessionStartTime: "2024-12-10T10:00:00Z",
        sessionEndTime: "2024-12-10T11:00:00Z",
      },
      {
        sessionId: "4",
        sessionName: "Zumba Class",
        sessionType: "Zumba",
        scheduledDate: "2024-12-10",
        sessionStartTime: "2024-12-10T12:00:00Z",
        sessionEndTime: "2024-12-10T13:00:00Z",
      },
    ];

    setTasks(sampleTasks);
  };

  useEffect(() => {
    if (selectedDate) {
      if (view === "day") {
        setSelectedDate(selectedDate);
        fetchTasks(selectedDate.toISOString().split("T")[0]);
      } else if (view === "week") {
        const start = startOfWeek(selectedDate);
        const end = endOfWeek(start);
        console.log(selectedDate);
        fetchTasks(
          start.toISOString().split("T")[0],
          end.toISOString().split("T")[0]
        );
        console.log("selected");
      }
    }
  }, [selectedDate, view, filterOptions]);

  const parseTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes();
    return [hours, minutes];
  };

  // const renderTasksForDay = (date: Date) => {
  //   const filteredTasks = tasks.filter(
  //     (task) =>
  //       new Date(task.scheduledDate).toDateString() === date.toDateString()
  //   );

  //   return filteredTasks.map((task, index) => {
  //     const [startHours, startMinutes] = parseTime(task.sessionStartTime);
  //     const [endHours, endMinutes] = parseTime(task.sessionEndTime);
  //     console.log(startHours, endHours);

  //     const startOffset = startHours * 60 + startMinutes;
  //     const endOffset = endHours * 60 + endMinutes;
  //     const height = endOffset - startOffset;
  //     console.log("date", startHours, startMinutes, endHours, endMinutes);

  //     const formatTime = (hours: number, minutes: number) => {
  //       const period = hours >= 12 ? "PM" : "AM";
  //       const adjustedHours = hours % 12 || 12;
  //       return `${adjustedHours.toString().padStart(2, "0")}:${minutes
  //         .toString()
  //         .padStart(2, "0")} ${period}`;
  //     };

  //     const startTime = formatTime(startHours, startMinutes);
  //     const endTime = formatTime(endHours, endMinutes);

  //     return (
  //       <Box
  //         key={index}
  //         className={`task-box ${task.sessionType
  //           .toLowerCase()
  //           .trim()
  //           .replace(" ", "-")}`}
  //         sx={{
  //           top: `${startOffset}px`,
  //           height: `${height}px`,
  //         }}
  //       >
  //         {view === "week" && (
  //              <div style={{display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center"}}>
  //              <div style={{ fontSize: "0.8rem", fontWeight: "bold" }}>
  //                {task.sessionName}
  //              </div>
  //              <div style={{ fontSize: "0.6em", fontWeight: "200px" }}>
  //                {startTime} - {endTime}
  //              </div>
  //            </div>
  //         )}

  //         {view === "day" && (
  //           <div style={{display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center"}}>
  //             <div style={{ fontSize: "1rem", fontWeight: "bold" }}>
  //               {task.sessionName}
  //             </div>
  //             <div style={{ fontSize: "0.8em", fontWeight: "200px" }}>
  //               {startTime} - {endTime}
  //             </div>
  //           </div>
  //         )}
  //       </Box>
  //     );
  //   });
  // };

  const renderTasksForDay = (date: Date) => {
    const filteredTasks = tasks.filter(
      (task) => new Date(task.scheduledDate).toDateString() === date.toDateString()
    );
  
    const formatTime = (hours: number, minutes: number) => {
      const period = hours >= 12 ? "PM" : "AM";
      const adjustedHours = hours % 12 || 12;
      return `${adjustedHours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")} ${period}`;
    };
  
    const TaskDetails: React.FC<{ sessionName: string; startTime: string; endTime: string; view: string }> = ({
      sessionName,
      startTime,
      endTime,
      view,
    }) => {
      const nameFontSize = view === 'week' ? '0.8rem' : '1.05rem';
      const timeFontSize = view === 'week' ? '0.7rem' : '0.8rem';
      return (
        <div className="task-detail-box">
          <div style={{ fontSize:nameFontSize, fontWeight: "bold" }}>{sessionName}</div>
          <div style={{ fontSize: timeFontSize, fontWeight: "200px" }}>
            {startTime} - {endTime}
          </div>
        </div>
      );
    };
  
    return filteredTasks.map((task, index) => {
      const [startHours, startMinutes] = parseTime(task.sessionStartTime);
      const [endHours, endMinutes] = parseTime(task.sessionEndTime);
  
      const startOffset = startHours * 60 + startMinutes;
      const endOffset = endHours * 60 + endMinutes;
      const height = endOffset - startOffset;
  
      const startTime = formatTime(startHours, startMinutes);
      const endTime = formatTime(endHours, endMinutes);
  
      return (
        <Box
          key={index}
          className={`task-box ${task.sessionType.toLowerCase().trim().replace(" ", "-")}`}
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

          <Box className="filter-container">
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
