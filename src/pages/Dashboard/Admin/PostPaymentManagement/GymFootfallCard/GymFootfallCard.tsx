import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  CircularProgress,
  Button,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import Tooltip from "@mui/material/Tooltip";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import InputAdornment from "@mui/material/InputAdornment";
import OutlinedInput from "@mui/material/OutlinedInput";
import { Message as MessageIcon } from "@mui/icons-material";
import AttendanceOverviewIcon from "../../../../../assets/media/gif/attendance_overview_icon.gif";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./GymFootfallCard.scss";
import { MenuItem, ToggleButton, ToggleButtonGroup } from "@mui/material";

interface DayAttendance {
  intensity: "high" | "medium" | "low" | "none";
  checkIns: number;
}

interface AttendanceData {
  overallAverage: number;
  timeline: {
    [timeSlot: string]: {
      [day: string]: DayAttendance;
    };
  };
}

interface AttendanceDetailModalProps {
  open: boolean;
  onClose: () => void;
  attendanceData: AttendanceData;
  timeSlots: string[];
  days: string[];
  getIntensityClass: (intensity: string) => string;
}

interface AttendanceData {
  totalCheckIns?: number;
  mostActiveDay?: string;
  peakHour?: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const formatNumberIndianStyle = (num: number | undefined): string => {
  if (num === undefined || num === null) {
    return "0";
  }
  const numStr = String(num);
  const [integerPart, decimalPart] = numStr.split(".");

  if (integerPart.length <= 3) {
    return numStr;
  }

  const lastThree = integerPart.substring(integerPart.length - 3);
  const otherNumbers = integerPart.substring(0, integerPart.length - 3);

  const formattedOtherNumbers = otherNumbers.replace(
    /\B(?=(\d{2})+(?!\d))/g,
    ","
  );

  let result = formattedOtherNumbers + "," + lastThree;
  if (decimalPart) {
    result += "." + decimalPart;
  }
  return result;
};

const getCalendarWeekOfMonth = (date: Date): number => {
  const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  const firstDayOfWeek = firstDayOfMonth.getDay();
  const dayInGrid = date.getDate() + firstDayOfWeek;
  return Math.ceil(dayInGrid / 7);
};
const AttendanceDetailModal: React.FC<AttendanceDetailModalProps> = ({
  open,
  onClose,
  attendanceData,
  timeSlots,
  days,
  getIntensityClass,
}) => {
  const currentGlobalDate = new Date();
  const currentGlobalMonthName = MONTHS[currentGlobalDate.getMonth()];
  const currentGlobalYear = currentGlobalDate.getFullYear();
  const currentGlobalCalendarWeek = getCalendarWeekOfMonth(currentGlobalDate);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    currentGlobalMonthName
  );
  const [selectedWeek, setSelectedWeek] = useState<string>(
    `${currentGlobalCalendarWeek}W`
  );
  const yearForCalculations = currentGlobalYear;
  const getWeeksInMonth = (monthName: string, year: number): string[] => {
    const monthIndex = MONTHS.indexOf(monthName);
    const firstDayOfMonth = new Date(year, monthIndex, 1);
    const lastDayOfMonth = new Date(year, monthIndex + 1, 0);
    const calendarGridStartDate = new Date(firstDayOfMonth);
    calendarGridStartDate.setDate(
      calendarGridStartDate.getDate() - firstDayOfMonth.getDay()
    );
    const calendarGridEndDate = new Date(lastDayOfMonth);
    calendarGridEndDate.setDate(
      calendarGridEndDate.getDate() + (6 - lastDayOfMonth.getDay())
    );
    const startUtc = Date.UTC(
      calendarGridStartDate.getFullYear(),
      calendarGridStartDate.getMonth(),
      calendarGridStartDate.getDate()
    );
    const endUtc = Date.UTC(
      calendarGridEndDate.getFullYear(),
      calendarGridEndDate.getMonth(),
      calendarGridEndDate.getDate()
    );

    const millisecondsPerDay = 24 * 60 * 60 * 1000;
    const numberOfDaysInGrid = (endUtc - startUtc) / millisecondsPerDay + 1;
    const numberOfWeekRows = Math.round(numberOfDaysInGrid / 7);

    const weeksArray: string[] = [];
    for (let i = 1; i <= numberOfWeekRows; i++) {
      weeksArray.push(`${i}W`);
    }
    return weeksArray;
  };

  const availableWeeks = getWeeksInMonth(selectedMonth, yearForCalculations);
  const getSpecificDate = (dayName: string): string => {
    const monthIndex = MONTHS.indexOf(selectedMonth);
    const weekNumber = parseInt(selectedWeek.replace("W", ""));
    const firstDayOfSelectedMonth = new Date(
      yearForCalculations,
      monthIndex,
      1
    );
    const dayOfWeekOfFirst = firstDayOfSelectedMonth.getDay();
    const sundayOfFirstCalendarWeek = new Date(firstDayOfSelectedMonth);
    sundayOfFirstCalendarWeek.setDate(
      firstDayOfSelectedMonth.getDate() - dayOfWeekOfFirst
    );
    const targetSunday = new Date(sundayOfFirstCalendarWeek);
    targetSunday.setDate(
      sundayOfFirstCalendarWeek.getDate() + (weekNumber - 1) * 7
    );
    const dayIndex = days.indexOf(dayName);

    const finalDate = new Date(targetSunday);
    finalDate.setDate(targetSunday.getDate() + dayIndex);

    return finalDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };
  const handleMonthChange = (event: SelectChangeEvent<string>) => {
    const newMonth = event.target.value as string;
    setSelectedMonth(newMonth);

    const today = new Date();
    if (
      MONTHS.indexOf(newMonth) === today.getMonth() &&
      yearForCalculations === today.getFullYear()
    ) {
      setSelectedWeek(`${getCalendarWeekOfMonth(today)}W`);
    } else {
      setSelectedWeek("1W");
    }
  };

  const handleWeekChange = (
    event: React.MouseEvent<HTMLElement>,
    newWeek: string | null
  ) => {
    if (newWeek !== null && availableWeeks.includes(newWeek)) {
      setSelectedWeek(newWeek);
    } else if (newWeek === null && availableWeeks.length > 0) {
      setSelectedWeek(availableWeeks[0] || "1W");
    }
  };

  useEffect(() => {
    if (availableWeeks.length > 0 && !availableWeeks.includes(selectedWeek)) {
      setSelectedWeek(availableWeeks[0]);
    } else if (availableWeeks.length === 0) {
      setSelectedWeek("1W");
    }
  }, [availableWeeks, selectedWeek]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      className="attendance-detail-modal"
    >
      <DialogTitle className="attendance-detail-modal-title">
        <Typography variant="subtitle1" className="modal-title-text">
          Gym Footfall
        </Typography>
        <Box className="attendance-detail-modal-filters">
          <FormControl size="small" className="month-dropdown">
            <InputLabel id="month-select-label">Month</InputLabel>
            <Select
              labelId="month-select-label"
              value={selectedMonth}
              onChange={handleMonthChange}
              input={<OutlinedInput label="Month" />}
              startAdornment={
                <InputAdornment position="start">
                  <CalendarTodayIcon className="calendar-icon" />
                </InputAdornment>
              }
            >
              {MONTHS.map((month) => (
                <MenuItem key={month} value={month}>
                  {month}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <IconButton
            onClick={onClose}
            className="attendance-detail-modal-close-button"
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent className="attendance-detail-modal-content">
        <Box className="attendance-detail-modal-body">
          <Box className="attendance-detail-modal-heatmap-section">
            <Box className="timeline-grid">
              <Box className="timeline-rows">
                {timeSlots.map((timeSlot) => (
                  <Box key={timeSlot} className="timeline-row">
                    <Typography variant="caption" className="time-label">
                      {timeSlot}
                    </Typography>
                    {days.map((day) => {
                      const specificDateStr = getSpecificDate(day);
                      const cellDate = new Date(specificDateStr);
                      const cellMonthIndex = cellDate.getMonth();
                      const cellYear = cellDate.getFullYear();

                      const selectedMonthIndex = MONTHS.indexOf(selectedMonth);

                      let tooltipTitle;

                      const isAdjacentMonth =
                        cellYear < yearForCalculations ||
                        (cellYear === yearForCalculations &&
                          cellMonthIndex < selectedMonthIndex) ||
                        cellYear > yearForCalculations ||
                        (cellYear === yearForCalculations &&
                          cellMonthIndex > selectedMonthIndex);

                      if (isAdjacentMonth) {
                        if (
                          cellYear < yearForCalculations ||
                          (cellYear === yearForCalculations &&
                            cellMonthIndex < selectedMonthIndex)
                        ) {
                          tooltipTitle = <div>Previous Month</div>;
                        } else if (
                          cellYear > yearForCalculations ||
                          (cellYear === yearForCalculations &&
                            cellMonthIndex > selectedMonthIndex)
                        ) {
                          tooltipTitle = <div>Next Month</div>;
                        }
                      } else {
                        const dayData =
                          attendanceData.timeline[timeSlot]?.[day];

                        const checkIns = dayData?.checkIns || 0;
                        const currentDate = new Date();
                        const timeSlotHourInner = parseInt(
                          timeSlot.split("-")[0]
                        );
                        const isAMInner = timeSlot.includes("AM");
                        let cellHourInner = timeSlotHourInner;
                        if (!isAMInner && timeSlotHourInner !== 12) {
                          cellHourInner += 12;
                        } else if (isAMInner && timeSlotHourInner === 12) {
                          cellHourInner = 0;
                        }

                        const cellDateTimeForTBD = new Date(cellDate);
                        cellDateTimeForTBD.setHours(cellHourInner, 0, 0, 0);

                        const isFuture = cellDateTimeForTBD > currentDate;

                        if (isFuture) {
                          tooltipTitle = <div>TBD</div>;
                        } else {
                          tooltipTitle = (
                            <div>
                              <div>
                                {day} {timeSlot}
                              </div>
                              <div>{specificDateStr}</div>
                              <div>Check-ins: {checkIns}</div>
                            </div>
                          );
                        }
                      }

                      const isTBD =
                        tooltipTitle &&
                        typeof tooltipTitle === "object" &&
                        "props" in tooltipTitle &&
                        tooltipTitle.props.children === "TBD";

                      const dayDataForStyling =
                        attendanceData.timeline[timeSlot]?.[day];
                      let intensityForStyling =
                        dayDataForStyling?.intensity || "none";

                      if (isTBD) {
                        intensityForStyling = "none";
                      }

                      let cellClasses = `intensity-cell ${getIntensityClass(
                        intensityForStyling
                      )}${isAdjacentMonth ? " adjacent-month-cell" : ""}`;

                      const isPreviousMonth =
                        tooltipTitle &&
                        typeof tooltipTitle === "object" &&
                        "props" in tooltipTitle &&
                        tooltipTitle.props.children === "Previous Month";
                      const isNextMonth =
                        tooltipTitle &&
                        typeof tooltipTitle === "object" &&
                        "props" in tooltipTitle &&
                        tooltipTitle.props.children === "Next Month";

                      if (isTBD || isPreviousMonth || isNextMonth) {
                        cellClasses += " blur-cell";
                      }

                      return (
                        <Tooltip
                          key={`${timeSlot}-${day}`}
                          title={tooltipTitle}
                          placement="top"
                          arrow
                        >
                          <Box className={cellClasses} />
                        </Tooltip>
                      );
                    })}
                  </Box>
                ))}
              </Box>
              <Box className="days-footer">
                <Box className="time-slot-placeholder"></Box>
                {days.map((day) => (
                  <Typography key={day} variant="caption" className="day-label">
                    {day}
                  </Typography>
                ))}
              </Box>
            </Box>
          </Box>
          <Box className="attendance-detail-modal-summary-section">
            <ToggleButtonGroup
              value={selectedWeek}
              exclusive
              onChange={handleWeekChange}
              aria-label="week selection"
              className="attendance-detail-modal-week-selector"
            >
              {availableWeeks.map((week) => (
                <ToggleButton key={week} value={week} aria-label={week}>
                  {week}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Box className="summary-item">
              <Typography variant="body2" className="summary-label">
                Total Check-ins
              </Typography>
              <Typography variant="h5" className="summary-value">
                {formatNumberIndianStyle(attendanceData.totalCheckIns)}
              </Typography>
            </Box>
            <Box className="summary-item">
              <Typography variant="body2" className="summary-label">
                Most Active Day
              </Typography>
              <Typography variant="h6" className="summary-value">
                {attendanceData.mostActiveDay || "N/A"}
              </Typography>
            </Box>
            <Box className="summary-item">
              <Typography variant="body2" className="summary-label">
                Peak Hour
              </Typography>
              <Typography variant="h6" className="summary-value-peak-hour">
                {attendanceData.peakHour || "N/A"}
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

interface AttendanceOverviewCardProps {
  branchId: number | null;
  onSettingsClick?: () => void;
}

const transformApiDataToTimeline = (
  weekData: any,
  timeSlots: string[],
  days: string[]
): AttendanceData => {
  const timeline: AttendanceData["timeline"] = {};
  const dayMap: { [key: string]: string } = {
    Sunday: "Sun",
    Monday: "Mon",
    Tuesday: "Tue",
    Wednesday: "Wed",
    Thursday: "Thu",
    Friday: "Fri",
    Saturday: "Sat",
  };

  timeSlots.forEach((slot) => {
    timeline[slot] = {};
    days.forEach((day) => {
      timeline[slot][day] = { intensity: "none", checkIns: 0 };
    });
  });

  if (!weekData || !weekData.heatmap) {
    return {
      overallAverage: 0,
      timeline,
      totalCheckIns: 0,
      mostActiveDay: "N/A",
      peakHour: "N/A",
    };
  }
  for (const dayFullName in weekData.heatmap) {
    const dayAbbr = dayMap[dayFullName];
    if (dayAbbr) {
      for (const hourRange24 in weekData.heatmap[dayFullName]) {
        const startHour24 = parseInt(hourRange24.split("-")[0], 10);
        const h = startHour24 % 12 === 0 ? 12 : startHour24 % 12;
        const ampm = startHour24 < 12 ? "AM" : "PM";
        const nextHour =
          (startHour24 + 1) % 12 === 0 ? 12 : (startHour24 + 1) % 12;
        const timeSlot12h = `${h}-${nextHour} ${ampm}`;

        if (timeline[timeSlot12h]) {
          const checkIns = weekData.heatmap[dayFullName][hourRange24];
          let intensity: "high" | "medium" | "low" = "low";
          if (checkIns > 30) intensity = "high";
          else if (checkIns > 10) intensity = "medium";

          timeline[timeSlot12h][dayAbbr] = { checkIns, intensity };
        }
      }
    }
  }

  return {
    overallAverage: 0,
    timeline,
    totalCheckIns: weekData.totalCheckins,
    mostActiveDay: weekData.mostActiveDay,
    peakHour: weekData.peakHour,
  };
};

const AttendanceOverviewCard: React.FC<AttendanceOverviewCardProps> = ({
  branchId,
}) => {
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [monthlyData, setMonthlyData] = useState<any>(null);
  const [attendanceData, setAttendanceData] = useState<AttendanceData | null>(
    null
  );
  const timeSlots = [
    "5-6 AM",
    "6-7 AM",
    "7-8 AM",
    "8-9 AM",
    "9-10 AM",
    "10-11 AM",
    "11-12 PM",
    "12-1 PM",
    "1-2 PM",
    "2-3 PM",
    "3-4 PM",
    "4-5 PM",
    "5-6 PM",
    "6-7 PM",
    "7-8 PM",
    "8-9 PM",
    "9-10 PM",
    "10-11 PM",
  ];

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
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
      case "high":
        return "intensity-high";
      case "medium":
        return "intensity-medium";
      case "low":
        return "intensity-low";
      default:
        return "intensity-none";
    }
  };
  useEffect(() => {
    const fetchInitialData = () => {
      if (!branchId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const today = new Date();
      const monthStr = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, "0")}`;

      apiGet(
        `${API.GYM_FOOTFALL_HEATMAP_API}?branchId=${branchId}&month=${monthStr}`
      )
        .then((response) => {
          if (response?.status?.code === 1000 && response.data) {
            setMonthlyData(response.data);
            const currentWeek = getCalendarWeekOfMonth(new Date());
            const weekKey = `week${currentWeek}`;
            if (response.data[weekKey]) {
              const transformedData = transformApiDataToTimeline(
                response.data[weekKey],
                timeSlots,
                days
              );
              setAttendanceData(transformedData);
            }
          } else {
            showAlert(
              response?.status?.message || "Failed to fetch data",
              "error"
            );
          }
        })
        .catch(() => {
          showAlert("An error occurred while fetching heatmap data.", "error");
        })
        .finally(() => setLoading(false));
    };

    fetchInitialData();
  }, [branchId]);

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  const handleViewMore = (): void => {
    setIsDetailModalOpen(true);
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
                <img
                  src={AttendanceOverviewIcon}
                  alt="attendance overview"
                  className="attendance-overview-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="card-title">
                Gym Footfall
              </Typography>
            </Box>
          </Box>

          <Box className="timeline-section">
            <Box className="timeline-header">
              <Button
                variant="text"
                className="view-more-btn"
                onClick={handleViewMore}
              >
                View More
              </Button>
            </Box>
            <Box className="heatmap-container">
              <Box className="timeline-grid">
                <Box className="timeline-rows">
                  {attendanceData &&
                    timeSlots.map((timeSlot) => (
                      <Box key={timeSlot} className="timeline-row">
                        <Typography variant="caption" className="time-label">
                          {timeSlot}
                        </Typography>
                        {days.map((day) => {
                          const dayAttendanceObject =
                            attendanceData.timeline[timeSlot]?.[day];
                          const intensityValue = dayAttendanceObject
                            ? dayAttendanceObject.intensity
                            : "none";

                          return (
                            <Box
                              key={`${timeSlot}-${day}`}
                              className={`intensity-cell ${getIntensityClass(
                                intensityValue
                              )}`}
                            />
                          );
                        })}
                      </Box>
                    ))}
                </Box>
                <Box className="days-footer">
                  <Box className="time-slot-placeholder"></Box>
                  {days.map((day) => (
                    <Typography
                      key={day}
                      variant="caption"
                      className="day-label"
                    >
                      {day}
                    </Typography>
                  ))}
                </Box>
              </Box>

              <Divider
                orientation="vertical"
                flexItem
                className="vertical-divider"
              />

              <Box className="heatmap-legend">
                <Typography variant="caption" className="legend-label">
                  More
                </Typography>
                <Box className="legend-swatches">
                  <Box className="legend-swatch intensity-high" />
                  <Box className="legend-swatch intensity-medium" />
                  <Box className="legend-swatch intensity-low" />
                  <Box className="legend-swatch intensity-none" />
                </Box>
                <Typography variant="caption" className="legend-label">
                  Less
                </Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
      {attendanceData && (
        <AttendanceDetailModal
          open={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          attendanceData={attendanceData}
          timeSlots={timeSlots}
          days={days}
          getIntensityClass={getIntensityClass}
        />
      )}
    </Box>
  );
};

export default AttendanceOverviewCard;
