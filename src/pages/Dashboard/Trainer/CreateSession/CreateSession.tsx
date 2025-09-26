import React, { useState, useEffect } from "react";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import * as API from "../../../../constants/api";
import { apiPost, apiGet } from "../../../../services/ApiServices";
import {
  convertTimeToDate,
  formatTimeFromDate,
  convertToTimestamp,
  getStartOfDayTimestamp,
} from "../../../../utils/TimeUtils";
import { SelectChangeEvent } from "@mui/material/Select";
import { useNavigate } from "react-router-dom";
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
import Grid from "@mui/material/Unstable_Grid2"; // Changed
import "./CreateSession.scss";
import { useUserContext } from "../../../../context/UserContext";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import utc from "dayjs/plugin/utc";
import { InputBaseComponentProps } from "@mui/material/InputBase";

dayjs.extend(utc);

dayjs.extend(isSameOrBefore);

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
  const [sessionTypes, setSessionTypes] = useState<
    { id: number; typeName: string }[]
  >([]);
  const [sessionType, setSessionType] = useState<number | string>("");
  const personalTrainingId = sessionTypes.find(
    (type) => type.typeName.toLowerCase() === "personal training"
  )?.id;
  const [sessionName, setSessionName] = useState("");
  const today = dayjs();
  const [sessionDateTimeStamp, setSessionDateTimeStamp] = useState<
    number | null
  >(null);
  const [sessionDate, setSessionDate] = useState<Dayjs | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [availableTimes, setAvailableTimes] = useState<
    { interval: string; durationToEnd: number }[]
  >([]);
  const [selectedTime, setSelectedTime] = useState<string | undefined>(
    undefined
  );
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>(
    []
  );
  const [maxParticipants, setMaxParticipants] = useState<number | undefined>(
    undefined
  );
  const recurringPatterns = ["none", "daily", "weekly", "monthly"];
  const [recurringPattern, setRecurringPattern] = useState("none");
  const [recurrenceEndDate, setRecurrenceEndDate] = useState<Dayjs | null>(
    null
  );
  const [enabledDurations, setEnabledDurations] = useState<boolean[]>(
    Array(durations.length).fill(false)
  );
  const [selectedDuration, setSelectedDuration] = useState<number | undefined>(
    undefined
  );
  const { roleId } = useUserContext();
  const navigate = useNavigate();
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
    fetchSessionTypes();
  }, []);

  const handleSessionTypeChange = (selectedId: number) => {
    setSessionType(selectedId);
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (selectedId) {
        newErrors.sessionType = "";
      }
      return newErrors;
    });
  };

  const handleSessionNameChange = (value: string) => {
    setSessionName(value);
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (value) {
        newErrors.sessionName = "";
      }
      return newErrors;
    });
  };

  const handleSessionDateChange = (selectedDate: Dayjs | null) => {
    const today = dayjs().startOf("day");
    const chosenDate = selectedDate?.startOf("day");
    const newErrors: { [key: string]: string } = { ...errors };

    if (!selectedDate) {
      newErrors.sessionDate = "Please select a valid date.";
      setSessionDate(null);
    } else if (chosenDate?.isBefore(today)) {
      newErrors.sessionDate =
        "The chosen date is in the past. Please select a valid date.";
      setSessionDate(null);
    } else {
      newErrors.sessionDate = "";
      setSessionDate(selectedDate);
      setSessionDateTimeStamp(getStartOfDayTimestamp(selectedDate));
      setSelectedDuration(undefined);
      setSelectedTime(undefined);
      setEnabledDurations([false, false, false, false]);
    }

    setErrors(newErrors);
  };

  useEffect(() => {
    if (timeSlots.length) {
      const allIntervals = timeSlots.flatMap((slot) =>
        calculateIntervals(slot.start, slot.end)
      );
      setAvailableTimes(allIntervals);
    } else {
      setAvailableTimes([]);
    }
  }, [timeSlots]);

  useEffect(() => {
    if (sessionDateTimeStamp) {
      fetchTimeSlots(sessionDateTimeStamp);
    }
  }, [sessionDateTimeStamp]);

  const fetchTimeSlots = (selectedDate: number) => {
    apiGet(`${API.CHECK_AVAILABILITY_API}?scheduleDate=${selectedDate}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string =
          response?.status?.message || "An unknown error occurred.";

        if (statusCode === 1000) {
          const availableSlots: { startTime: number; endTime: number }[] =
            response?.data?.availableSlots || [];

          if (availableSlots.length) {
            const formattedTimeSlots: TimeSlot[] = availableSlots.map(
              (slot, index) => ({
                id: String(index + 1),
                start: new Date(slot.startTime * 1000)
                  .toISOString()
                  .split("T")[1]
                  .slice(0, 5),
                end: new Date(slot.endTime * 1000)
                  .toISOString()
                  .split("T")[1]
                  .slice(0, 5),
              })
            );

            setTimeSlots(formattedTimeSlots);
          } else {
            setTimeSlots([]);
          }
        } else {
          showAlert(message, "error");
        }
      })
      .catch(() => {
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
    const start = convertTimeToDate(startTime);
    const end = convertTimeToDate(endTime);
    const convertedEnd = new Date(end.getTime() - 45 * 60 * 1000);

    const intervals: { interval: string; durationToEnd: number }[] = [];
    let current = new Date(start);

    while (current <= convertedEnd) {
      const durationToEnd = Math.round(
        (end.getTime() - current.getTime()) / (60 * 1000)
      );
      intervals.push({
        interval: formatTimeFromDate(current),
        durationToEnd,
      });
      current = new Date(current.getTime() + 5 * 60 * 1000);
    }

    return intervals;
  };

  const handleSlotClick = (slot: string, duration: number) => {
    setSelectedDuration(undefined);
    setSelectedTime(slot);
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (slot) {
        newErrors.selectedTime = "";
      }
      return newErrors;
    });
    const updatedEnabledDurations = durations.map((d) => d <= duration);
    setEnabledDurations(updatedEnabledDurations);
  };

  const handleDurationClick = (index: number) => {
    if (enabledDurations[index]) {
      setSelectedDuration(durations[index]);
      setErrors((prevErrors) => {
        const newErrors = { ...prevErrors };
        if (index) {
          newErrors.selectedDuration = "";
        }
        return newErrors;
      });
    }
  };

  const fetchSessionTypes = () => {
    apiGet(API.GET_SESSION_TYPES)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const sessionTypes: { id: number; typeName: string }[] =
            response?.data?.session_types || [];

          if (sessionTypes.length) {
            setSessionTypes(
              sessionTypes.map((sessionType) => ({
                id: sessionType.id,
                typeName: sessionType.typeName,
              }))
            );
          } else {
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

  const fetchParticipants = () => {
    apiGet(API.getClientsApi(roleId))
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const clients: { id: string; name: string }[] =
            response?.data?.clients || [];

          if (clients.length) {
            const participants: Participant[] = clients.map((client) => ({
              id: client.id,
              name: client.name,
            }));
            setParticipants(participants);
          } else {
            setParticipants([]);
            showAlert("No clients found.", "info");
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
          "Failed to fetch participants. Please check your connection.",
          "error"
        );
      });
  };

  const handleMaxParticipantsChange = (value: string | number) => {
    setMaxParticipants(value === undefined ? undefined : Number(value));

    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };

      if (Number(value) <= 0) {
        newErrors.maxParticipants = "The value cannot be zero or negative";
      } else {
        newErrors.maxParticipants = "";
      }

      return newErrors;
    });
  };

  const handleRecurrenceEndDateChange = (endDate: Dayjs | null) => {
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };

      if (!sessionDate) {
        newErrors.recurrenceEndDate =
          "Choose the session date first to set the end date.";
        setRecurrenceEndDate(null);
      } else if (!endDate) {
        newErrors.recurrenceEndDate = "Please select a valid end date.";
        setRecurrenceEndDate(null);
      } else {
        const startDate = dayjs(sessionDate).startOf("day");
        const endDateObj = endDate.startOf("day");

        if (endDateObj.isSameOrBefore(startDate)) {
          newErrors.recurrenceEndDate =
            "Recurrence end date must be after the session date.";
          setRecurrenceEndDate(null);
        } else {
          newErrors.recurrenceEndDate = "";
          setRecurrenceEndDate(endDate);
        }
      }

      return newErrors;
    });
  };

  const handleCancelClick = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleConfirmCancel = () => {
    setOpenDialog(false);
    navigate("/dashboard/trainer-dashboard/view-schedule", { replace: true });
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (sessionType === "") {
      newErrors.sessionType = "Session type is required";
    } else if (
      sessionType === personalTrainingId &&
      selectedParticipants.length === 0
    ) {
      newErrors.selectedParticipants =
        "Select at least one participant for Personal Training";
    } else if (
      sessionType !== personalTrainingId &&
      maxParticipants === undefined
    ) {
      newErrors.maxParticipants =
        "Please set the maximum number of participants";
    }

    if (sessionName.trim() === "") {
      newErrors.sessionName = "Session name is required";
    }
    if (sessionDate === null) {
      newErrors.sessionDate = "Session Date is required";
    }
    if (selectedTime == undefined) {
      newErrors.selectedTime = "Timeslot is required";
    }
    if (selectedDuration == undefined) {
      newErrors.selectedDuration = "Duration of the session is required";
    }
    if (recurringPattern !== "none" && recurrenceEndDate === null) {
      newErrors.recurrenceEndDate = "Recurrence end date is required";
    } else if (
      sessionDate &&
      dayjs(recurrenceEndDate).isBefore(dayjs(sessionDate))
    ) {
      newErrors.recurrenceEndDate =
        "Recurrence end date must be after the session date.";
    }

    setErrors((prevErrors) => ({
      ...prevErrors,
      ...newErrors,
    }));

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const sessionData = {
      trainerId: roleId,
      sessionStartTime: sessionDate
        ? selectedTime
          ? convertToTimestamp(sessionDate, selectedTime)
          : null
        : null,
      duration: selectedDuration,
      sessionType: sessionType === "" ? null : sessionType,
      sessionName,
      maxParticipants: maxParticipants ? maxParticipants : null,
      recurrencePattern: recurringPattern,
      recurrenceEndDate: recurrenceEndDate
        ? getStartOfDayTimestamp(recurrenceEndDate)
        : null,
      participants: selectedParticipants.map((id) => {
        const participant = participants.find((p) => p.id === id);
        return { id: participant?.id, name: participant?.name };
      }),
    };

    apiPost(API.CREATE_SESSION_API, sessionData)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          showAlert("Session created successfully.", "success");
          navigate("/dashboard/trainer-dashboard/session-details", {
            replace: true,
          });
        } else {
          showAlert(message || "Failed to create session.", "error");
        }
      })
      .catch(() => {
        showAlert(
          "An error occurred while creating the session. Please try again later.",
          "error"
        );
      });
  };

  const handleSelectedParticipantsChange = (e: SelectChangeEvent<string[]>) => {
    const values = e.target.value as string[];

    setSelectedParticipants(values);

    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };

      if (sessionType === personalTrainingId && values.length === 0) {
        newErrors.selectedParticipants =
          "Select at least one participant for Personal Training";
      } else {
        newErrors.selectedParticipants = "";
      }

      return newErrors;
    });
  };

  const CustomInputComponent = React.forwardRef<
    HTMLInputElement,
    InputBaseComponentProps
  >((props, ref) => {
    const { value, ...rest } = props;

    const formatDate = (date: any): string => {
      if (!date) return "";
      const d = new Date(date);
      if (isNaN(d.getTime())) return "";
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const formattedValue = value ? formatDate(value) : "";

    return <input ref={ref} {...rest} value={formattedValue} />;
  });

  return (
    <Box className="create-session-outer-container">
      <Box className="header">
        <Typography className="page-title">Create Session</Typography>
        <Box className="buttons-container">
          <Button
            variant="contained"
            className="button"
            onClick={handleCancelClick}
            sx={{ backgroundColor: "#f9f9f9", color: "#dc362e" }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            className="button"
            sx={{ backgroundColor: "#dc362e" }}
            onClick={handleSubmit}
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
                variant="contained"
                sx={{
                  marginBottom: "1rem",
                  marginRight: "0.5rem",
                  backgroundColor: "#dc362e",
                }}
              >
                Yes, sure
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Box>
      <Box className="create-session">
        <CustomAlert
          message={alertMessage}
          severity={alertSeverity}
          isVisible={isAlertVisible}
          onClose={() => setIsAlertVisible(false)}
        />

        <form onSubmit={handleSubmit} className="session-form" noValidate>
          <FormControl fullWidth error={!!errors.sessionType}>
            <InputLabel>
              Session Type<span> *</span>
            </InputLabel>
            <Select
              value={sessionType}
              onChange={(e) => handleSessionTypeChange(Number(e.target.value))}
              label="Session Type"
              required
            >
              {sessionTypes.map((session) => (
                <MenuItem key={session.id} value={session.id}>
                  {" "}
                  {session.typeName.charAt(0).toUpperCase() +
                    session.typeName.slice(1)}{" "}
                </MenuItem>
              ))}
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

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="Session Date"
              value={sessionDate}
              onChange={(newValue) => {
                if (newValue) {
                  handleSessionDateChange(newValue);
                }
              }}
              minDate={today}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  required
                  error={!!errors.sessionDate}
                  helperText={errors.sessionDate}
                  InputProps={{
                    ...params.InputProps,
                    inputComponent: CustomInputComponent,
                  }}
                />
              )}
            />
          </LocalizationProvider>

          <Box>
            <Typography gutterBottom>Available Time Slots *</Typography>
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
              <Box className="slot-container-scrollable">
                <Grid container spacing={1}>
                  {availableTimes.map((item, index) => (
                    <Grid
                      xs={1.5}
                      key={index}
                      className={`slot-container ${selectedTime === item.interval ? "selected" : ""
                        }`}
                      onClick={() =>
                        handleSlotClick(item.interval, item.durationToEnd)
                      }
                    >
                      {item.interval}
                    </Grid>
                  ))}
                </Grid>
              </Box>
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
            <Typography gutterBottom>Available Duration *</Typography>
            <Grid container spacing={1}>
              {durations.map((duration, index) => (
                <Grid
                  xs={3}
                  key={index}
                  onClick={() => {
                    if (enabledDurations[index]) handleDurationClick(index);
                  }}
                  className={`duration-container ${!enabledDurations[index]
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
              onChange={handleSelectedParticipantsChange}
              disabled={sessionType !== personalTrainingId}
              renderValue={(selected) => (
                <Box className="participants-field">
                  {(selected as string[]).map((value) => {
                    const participant = participants.find(
                      (p) => p.id === value
                    );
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
                    disabled={sessionType !== personalTrainingId}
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
            disabled={sessionType === personalTrainingId}
            className="max-participants"
          />

          <FormControl fullWidth>
            <InputLabel>Recurring Pattern</InputLabel>
            <Select
              value={recurringPattern}
              label="Recurring Pattern"
              onChange={(e) => setRecurringPattern(e.target.value)}
            >
              {recurringPatterns.map((pattern) => (
                <MenuItem key={pattern} value={pattern}>
                  {pattern.charAt(0).toUpperCase() + pattern.slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {recurringPattern && recurringPattern !== "none" && (
         

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="Recurrence End Date"
              value={recurrenceEndDate}
              onChange={(newValue) => {
                handleRecurrenceEndDateChange(newValue);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  error={!!errors.recurrenceEndDate}
                  helperText={errors.recurrenceEndDate}
                  InputProps={{
                    ...params.InputProps,
                    inputComponent: CustomInputComponent,
                  }}
                />
              )}
            />
          </LocalizationProvider>
          )}
        </form>
      </Box>
    </Box>
  );
};

export default CreateSession;