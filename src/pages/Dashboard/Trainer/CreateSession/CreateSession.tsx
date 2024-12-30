import React, { useState, useEffect } from "react";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import * as API from "../../../../constants/Api";
import { apiPost, apiGet } from "../../../../services/ApiServices";
import {
  TextField,
  Select,
  MenuItem,
  Button,
  InputLabel,
  FormControl,
  Checkbox,
  ListItemText,
  Typography,
  Box,
  FormHelperText,
  Dialog,
  DialogActions,
  DialogContent,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import "./CreateSession.scss";

interface Participant {
  id: string;
  name: string;
}

interface TimeSlot {
  id: string;
  start: string;
  end: string;
}

const durations = [45, 60, 75, 90];

const CreateSession: React.FC = () => {
  const [sessionType, setSessionType] = useState("");
  const [sessionName, setSessionName] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [availableTimes, setAvailableTimes] = useState<
    { interval: string; durationToEnd: number }[]
  >([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>(
    []
  );
  const [maxParticipants, setMaxParticipants] = useState<number | string>("");
  const [recurringPattern, setRecurringPattern] = useState("none");
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("");
  const [enabledDurations, setEnabledDurations] = useState<boolean[]>(
    Array(durations.length).fill(false)
  );
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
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

  useEffect(() => {
    fetchParticipants();
  }, []);

  useEffect(() => {
    if (sessionDate) {
      fetchTimeSlots(sessionDate);
    }
  }, [sessionDate]);

  const handleSessionTypeChange = (value: string) => {
    setSessionType(value);
    const newErrors: { [key: string]: string } = {};
    if (value) {
      newErrors.sessionType = "";
      setErrors(newErrors);
    }
    setSelectedParticipants([]);
    setMaxParticipants("");
  };

  const handleSessionNameChange = (value: string) => {
    setSessionName(value);
    const newErrors: { [key: string]: string } = {};
    if (value) {
      newErrors.sessionName = "";
      setErrors(newErrors);
    }
  };

  const handleSessionDateChange = (selectedDate: string) => {
    const today = new Date();
    const chosenDate = new Date(selectedDate);
    today.setHours(0, 0, 0, 0);
    const newErrors: { [key: string]: string } = {};

    if (chosenDate < today) {
      newErrors.sessionDate =
        "The chosen date is in the past. Please select a valid date.";
      setErrors(newErrors);
      setSessionDate("");
      return;
    }

    setSessionDate(selectedDate);
    setSelectedDuration(null);
    setSelectedTime(null);
    setEnabledDurations([false, false, false, false]);
    errors.sessionDate = "";
  };

  useEffect(() => {
    if (timeSlots.length > 0) {
      const allIntervals = timeSlots.flatMap((slot) =>
        calculateIntervals(slot.start, slot.end)
      );
      setAvailableTimes(allIntervals);
    } else {
      setAvailableTimes([]);
    }
  }, [timeSlots]);

  const fetchTimeSlots = (selectedDate: string) => {
    apiGet(`${API.CHECK_AVAILABILITY_API}?date=${selectedDate}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;

        switch (statusCode) {
          case 1000:
            const availableSlots: { startTime: string; endTime: string }[] =
              response?.data?.data?.[0]?.availableSlots || [];

            if (availableSlots.length > 0) {
              const formattedTimeSlots: TimeSlot[] = availableSlots.map(
                (slot, index) => ({
                  id: String(index + 1),
                  start: new Date(slot.startTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  end: new Date(slot.endTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                })
              );
              setTimeSlots(formattedTimeSlots);
            } else {
              setTimeSlots([]);
              showAlert("No available slots for the selected date", "info");
            }
            break;

          case 2003:
            showAlert("Trainer information not found.", "error");
            break;

          case 2004:
            showAlert(
              "You don't have permission to view available slots.",
              "error"
            );
            break;

          case 2005:
            showAlert(
              "Shift timings not found for the selected date.",
              "error"
            );
            break;

          case 500:
            showAlert(
              "An internal server error occurred. Please try again later.",
              "error"
            );
            break;

          default:
            showAlert(
              "An unknown error occurred. Please try again later.",
              "error"
            );
            break;
        }
      })
      .catch((error: Error) => {
        showAlert(
          "Failed to fetch time slots. Please check your connection.",
          "error"
        );
      });
  };

  const calculateIntervals = (
    startTime: string,
    endTime: string
  ): { interval: string; durationToEnd: number }[] => {
    const parseTime = (time: string): Date => {
      const [hourMinute, meridian] = time.split(" ");
      const [hour, minute] = hourMinute.split(":").map(Number);
      const adjustedHour =
        meridian === "PM" && hour !== 12
          ? hour + 12
          : hour === 12 && meridian === "AM"
          ? 0
          : hour;
      const date = new Date();
      date.setHours(adjustedHour, minute, 0, 0);
      return date;
    };

    const formatTime = (date: Date): string => {
      const hours = date.getHours() % 12 || 12;
      const minutes = date.getMinutes().toString().padStart(2, "0");
      const meridian = date.getHours() >= 12 ? "PM" : "AM";
      return `${hours}:${minutes} ${meridian}`;
    };

    const start = parseTime(startTime);
    const end = parseTime(endTime);
    const convertedEnd = new Date(end.getTime() - 45 * 60 * 1000);

    const intervals: { interval: string; durationToEnd: number }[] = [];
    let current = new Date(start);

    while (current <= convertedEnd) {
      const durationToEnd = Math.round(
        (end.getTime() - current.getTime()) / (60 * 1000)
      );
      intervals.push({
        interval: formatTime(current),
        durationToEnd,
      });
      current = new Date(current.getTime() + 5 * 60 * 1000);
    }

    return intervals;
  };

  const convertToTimestamp = (date: string, time: string) => {
    const dateParts = date.split("-");
    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1;
    const day = parseInt(dateParts[2], 10);

    const [timeString, period] = time.split(" ");
    const [hours, minutes] = timeString.split(":").map(Number);

    let hours24 = hours;
    if (period === "PM" && hours24 !== 12) hours24 += 12;
    if (period === "AM" && hours24 === 12) hours24 = 0;

    const combinedDate = new Date(Date.UTC(year, month, day, hours24, minutes));

    return combinedDate.toISOString();
  };

  const handleSlotClick = (slot: string, duration: number) => {
    setSelectedDuration(null);
    setSelectedTime(slot);
    errors.selectedTime = "";
    const updatedEnabledDurations = durations.map((d) => d <= duration);
    setEnabledDurations(updatedEnabledDurations);
  };

  const handleDurationClick = (index: number) => {
    if (enabledDurations[index]) {
      setSelectedDuration(durations[index]);
      errors.selectedDuration = "";
    }
  };

  const fetchParticipants = () => {
    apiGet(API.GET_CLIENTS_OF_TRAINER)
      .then((response) => {
        const statusCode: number = response?.status?.code;

        switch (statusCode) {
          case 1000:
            const clients: { id: string; name: string }[] =
              response?.data?.data?.[0]?.clients || [];

            if (clients.length > 0) {
              const participants: Participant[] = clients.map((client) => ({
                id: client.id,
                name: client.name,
              }));
              setParticipants(participants);
            } else {
              setParticipants([]);
              showAlert("No clients found.", "info");
            }
            break;

          case 2003:
            showAlert("Trainer information not found.", "error");
            break;

          case 2004:
            showAlert("You don't have permission to view clients.", "error");
            break;

          default:
            showAlert(
              "An unknown error occurred. Please try again later.",
              "error"
            );
            break;
        }
      })
      .catch((error: Error) => {
        showAlert(
          "Failed to fetch participants. Please check your connection.",
          "error"
        );
      });
  };

  const handleMaxParticipantsChange = (value: string | number) => {
    setMaxParticipants(value === "" ? "" : Number(value));
    const newErrors: { [key: string]: string } = {};
    if (Number(value) <= 0) {
      newErrors.maxParticipants = "The value cannot be zero or negative";
      setErrors(newErrors);
      return;
    }
    newErrors.maxParticipants = "";
    setErrors(newErrors);
  };

  const handleRecurrenceEndDateChange = (endDate: string) => {
    const newErrors: { [key: string]: string } = {};
    if (!sessionDate) {
      newErrors.recurrenceEndDate =
        "Choose the session date first to set the end date.";
      setErrors(newErrors);
      setRecurrenceEndDate("");
      return;
    }

    const startDate = new Date(sessionDate);
    const endDateObj = new Date(endDate);

    if (endDateObj <= startDate) {
      newErrors.recurrenceEndDate =
        "Recurrence end date must be after the session date.";
      setErrors(newErrors);
      setRecurrenceEndDate("");
    } else {
      newErrors.recurrenceEndDate = "";
      setErrors(newErrors);
      setRecurrenceEndDate(endDate);
    }
  };

  const handleCancelClick = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleConfirmCancel = () => {
    setOpenDialog(false);
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (sessionType.trim() === "") {
      newErrors.sessionType = "Session type is required";
    } else if (
      sessionType.trim() === "personal training" &&
      selectedParticipants.length === 0
    ) {
      newErrors.selectedParticipants =
        "Select at least one participant for Personal Training";
    } else if (sessionType !== "personal training" && maxParticipants === "") {
      newErrors.maxParticipants =
        "Please set the maximum number of participants";
    }

    if (sessionName.trim() === "") {
      newErrors.sessionName = "Session name is required";
    }
    if (sessionDate.trim() === "") {
      newErrors.sessionDate = "Session Date is required";
    }
    if (selectedTime == null) {
      newErrors.selectedTime = "Timeslot is required";
    }
    if (selectedDuration == null) {
      newErrors.selectedDuration = "Duration of the session is required";
    }
    if (recurringPattern !== "none" && recurrenceEndDate.trim() === "") {
      newErrors.recurrenceEndDate = "Recurrence end date is required";
    } else if (new Date(sessionDate) <= new Date(recurrenceEndDate)) {
      newErrors.recurrenceEndDate =
        "Recurrence end date must be after the session date.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const sessionData = {
      sessionStartTime: convertToTimestamp(sessionDate, selectedTime),
      duration: selectedDuration,
      sessionType,
      sessionName,
      maxParticipants,
      recurringPattern,
      recurrenceEndDate,
      participants: selectedParticipants,
    };

    apiPost(API.CREATE_SESSION_API, sessionData)
      .then((response) => {
        const statusCode = response?.data?.status?.code;

        switch (statusCode) {
          case 1000:
            showAlert("Session created successfully.", "success");
            break;

          case 2003:
            showAlert("Trainer not found. Please contact support.", "error");
            break;

          case 2004:
            showAlert(
              "You do not have permission to create a session.",
              "error"
            );
            break;

          case 3001:
            const conflictMessage =
              response?.data?.message ||
              "Session timings conflict detected. Please choose a different time.";
            showAlert(conflictMessage, "error");
            break;

          default:
            const errorMessage =
              response?.data?.message || "Failed to create session.";
            showAlert(errorMessage, "error");
            break;
        }
      })
      .catch((error) => {
        console.error("Error creating session:", error);
        showAlert(
          "An error occurred while creating the session. Please try again later.",
          "error"
        );
      });
  };

  return (
    <Box className="create-session">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Typography variant="h4" className="page-title">
        Create Session
      </Typography>

      <form onSubmit={handleSubmit} className="session-form" noValidate>
        <FormControl fullWidth error={!!errors.sessionType}>
          <InputLabel>
            Session Type<span> *</span>
          </InputLabel>
          <Select
            value={sessionType}
            onChange={(e) => handleSessionTypeChange(e.target.value)}
            label="Session Type"
            required
          >
            <MenuItem value="personal training">Personal Training</MenuItem>
            <MenuItem value="yoga">Yoga</MenuItem>
            <MenuItem value="zumba">Zumba</MenuItem>
            <MenuItem value="HIIT">HIIT</MenuItem>
          </Select>
          {errors.sessionType && (
            <FormHelperText>{errors.sessionType}</FormHelperText>
          )}
        </FormControl>

        <TextField
          label="Session Name"
          value={sessionName}
          onChange={(e) => handleSessionNameChange(e.target.value)}
          fullWidth
          required
          error={!!errors.sessionName}
          helperText={errors.sessionName}
        />

        <TextField
          label="Session Date"
          type="date"
          value={sessionDate}
          onChange={(e) => handleSessionDateChange(e.target.value)}
          fullWidth
          required
          slotProps={{
            inputLabel: {
              shrink: true,
            },
          }}
          error={!!errors.sessionDate}
          helperText={errors.sessionDate}
        />

        <Box>
          <Typography gutterBottom>Available Time Slots</Typography>
          {!sessionDate ? (
            <Typography
              variant="body2"
              color="textSecondary"
              className="error-info-text"
            >
              Select a date to know your availability.
            </Typography>
          ) : availableTimes.length === 0 ? (
            <Typography
              variant="body2"
              color="textSecondary"
              className="error-info-text"
            >
              There is no availability for the selected date.
            </Typography>
          ) : (
            <Grid container spacing={1}>
              {availableTimes.map((item, index) => (
                <Grid
                  size={{ xs: 1.5 }}
                  key={index}
                  className={`slot-container ${
                    selectedTime === item.interval ? "selected" : ""
                  }`}
                  onClick={() =>
                    handleSlotClick(item.interval, item.durationToEnd)
                  }
                >
                  {item.interval}
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {errors.selectedTime && (
          <>
            <Box>
              <Typography
                variant="body2"
                color="error"
                className="error-info-text"
              >
                {errors.selectedTime} *
              </Typography>
            </Box>
          </>
        )}

        <Box>
          <Typography gutterBottom>Available Duration</Typography>
          <Grid container spacing={1}>
            {durations.map((duration, index) => (
              <Grid
                size={{ xs: 3 }}
                key={index}
                onClick={() => {
                  if (enabledDurations[index]) handleDurationClick(index);
                }}
                className={`duration-container ${
                  !enabledDurations[index]
                    ? "disabled"
                    : selectedDuration === duration
                    ? "selected"
                    : ""
                }`}
              >
                {`${duration} mins`}
              </Grid>
            ))}
          </Grid>
        </Box>

        {errors.selectedDuration && (
          <>
            <Box>
              <Typography
                variant="body2"
                color="error"
                className="error-info-text"
              >
                {errors.selectedDuration} *
              </Typography>
            </Box>
          </>
        )}

        <FormControl fullWidth error={!!errors.selectedParticipants}>
          <InputLabel>Participants</InputLabel>
          <Select
            multiple
            value={selectedParticipants}
            label="Participants"
            onChange={(e) => {
              const values = e.target.value as string[];
              setSelectedParticipants(values);
              errors.selectedParticipants = "";
            }}
            disabled={sessionType !== "personal training"}
            renderValue={(selected) => (
              <Box className="participants-field">
                {(selected as string[]).map((value) => {
                  const participant = participants.find((p) => p.id === value);
                  return (
                    <Box key={value} className="participants-value-display">
                      {participant?.name || value}
                      <span
                        className="participants-value-close"
                        onMouseDown={(e) => {
                          e.stopPropagation();
                        }}
                        onClick={() => {
                          setSelectedParticipants((prev) =>
                            prev.filter((id) => id !== value)
                          );
                        }}
                      >
                        ✖
                      </span>
                    </Box>
                  );
                })}
              </Box>
            )}
          >
            {participants.map((participant) => (
              <MenuItem key={participant.id} value={participant.id}>
                <Checkbox
                  checked={selectedParticipants.indexOf(participant.id) > -1}
                  disabled={sessionType !== "personal training"}
                />
                <ListItemText primary={participant.name} />
              </MenuItem>
            ))}
          </Select>
          {errors.selectedParticipants && (
            <FormHelperText>{errors.selectedParticipants}</FormHelperText>
          )}
        </FormControl>

        <TextField
          label="Max Participants"
          type="number"
          value={maxParticipants}
          onChange={(e) => handleMaxParticipantsChange(e.target.value)}
          fullWidth
          placeholder="1"
          error={!!errors.maxParticipants}
          helperText={errors.maxParticipants}
          disabled={sessionType === "personal training"}
          className="max-participants"
        />

        <FormControl fullWidth>
          <InputLabel>Recurring Pattern</InputLabel>
          <Select
            value={recurringPattern}
            label="Recurring Pattern"
            onChange={(e) => setRecurringPattern(e.target.value)}
          >
            <MenuItem value="none">None</MenuItem>
            <MenuItem value="daily">Daily</MenuItem>
            <MenuItem value="weekly">Weekly</MenuItem>
            <MenuItem value="monthly">Monthly</MenuItem>
          </Select>
        </FormControl>

        {recurringPattern && recurringPattern !== "none" && (
          <TextField
            label="Recurrence End Date"
            type="date"
            value={recurrenceEndDate}
            onChange={(e) => handleRecurrenceEndDateChange(e.target.value)}
            fullWidth
            error={!!errors.recurrenceEndDate}
            helperText={errors.recurrenceEndDate}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
          />
        )}

        <Box className="buttons-container">
          <Button
            variant="outlined"
            color="primary"
            className="button"
            onClick={handleCancelClick}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            className="button"
          >
            Create
          </Button>

          <Dialog open={openDialog} onClose={handleCloseDialog}>
            <DialogContent>
              <p>Your changes will not be saved. Are you sure?</p>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={handleCloseDialog}
                color="primary"
                variant="outlined"
                sx={{ marginBottom: "1rem", marginRight: "0.5rem" }}
              >
                No
              </Button>
              <Button
                onClick={handleConfirmCancel}
                color="secondary"
                variant="contained"
                sx={{ marginBottom: "1rem", marginRight: "0.5rem" }}
              >
                Yes, sure
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </form>
    </Box>
  );
};

export default CreateSession;
