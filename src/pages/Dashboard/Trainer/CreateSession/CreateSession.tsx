import React, { useState, useEffect } from "react";
import axios from "axios";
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
} from "@mui/material";
import Grid from '@mui/material/Grid2';
import "./CreateSession.scss";

interface Location {
  id: string;
  name: string;
}

interface Participant {
  id: string;
  name: string;
}

interface TimeSlot {
  id: string;
  start: string;
  end: string;
}

const CreateSession: React.FC = () => {
  const [sessionType, setSessionType] = useState("");
  const [sessionName, setSessionName] = useState("");
  const [date, setDate] = useState("");
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [locations, setLocations] = useState<Location[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [maxParticipants, setMaxParticipants] = useState<number | undefined>();
  const [recurringPattern, setRecurringPattern] = useState("");
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("");

  useEffect(() => {
    fetchLocations();
    fetchParticipants();
  }, []);

  useEffect(() => {
    if (date) {
      fetchTimeSlots(date);
    }
  }, [date]);

  const fetchLocations = async () => {
    try {
      const sampleLocations: Location[] = [
        { id: "1", name: "New York" },
        { id: "2", name: "Los Angeles" },
        { id: "3", name: "Chicago" },
        { id: "4", name: "Houston" },
        { id: "5", name: "Phoenix" },
      ];
      setLocations(sampleLocations);
    } catch (error) {
      alert("Failed to fetch locations");
    }
  };

  const fetchParticipants = async () => {
    try {
      const sampleParticipants: Participant[] = [
        { id: "1", name: "John Doe" },
        { id: "2", name: "Jane Smith" },
        { id: "3", name: "Alice Johnson" },
        { id: "4", name: "Bob Brown" },
        { id: "5", name: "Charlie Davis" },
      ];
      setParticipants(sampleParticipants);
    } catch (error) {
      alert("Failed to fetch participants");
    }
  };

  const fetchTimeSlots = async (selectedDate: string) => {
    try {
      const sampleTimeSlots = [
        { id: "1", start: "9:00 AM", end: "9:30 AM" },
        { id: "2", start: "10:00 AM", end: "10:30 AM" },
        { id: "3", start: "10:30 AM", end: "11:00 AM" },
        { id: "4", start: "12:30 PM", end: "1:00 PM" },
        { id: "5", start: "1:30 PM", end: "2:00 PM" },
      ];
      setTimeSlots(sampleTimeSlots);
    } catch (error) {
      alert("Failed to fetch time slots");
    }
  };


  const calculateIntervals = (startTime: string, endTime: string): string[] => {
    const parseTime = (time: string): Date => {
      const [hourMinute, meridian] = time.split(" ");
      const [hour, minute] = hourMinute.split(":").map(Number);
      const adjustedHour = meridian === "PM" && hour !== 12 ? hour + 12 : hour === 12 && meridian === "AM" ? 0 : hour;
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

    const intervals: string[] = [];
    let current = new Date(start);

    while (current <= convertedEnd) {
      intervals.push(formatTime(current));
      current = new Date(current.getTime() + 5 * 60 * 1000);
    }

    return intervals;
  };

  const handleSlotClick = (slot: string) => {
    setSelectedTime(slot);
  };

  useEffect(() => {
    if (timeSlots.length > 0) {
      const allIntervals = timeSlots.flatMap((slot) =>
        calculateIntervals(slot.start, slot.end)
      );
      setAvailableTimes(allIntervals);
    }
  }, [timeSlots]);

  const handleDateChange = (selectedDate: string) => {
    const today = new Date();
    const chosenDate = new Date(selectedDate);
    today.setHours(0, 0, 0, 0);

    if (chosenDate < today) {
      alert("The chosen date is in the past. Please select a valid date.");
      setDate("");
      return;
    }

    setDate(selectedDate);
  };

  const handleRecurrenceEndDateChange = (endDate: string) => {
    const startDate = new Date(date);
    const endDateObj = new Date(endDate);

    if (endDateObj <= startDate) {
      alert("Recurrence end date must be after the session date.");
      setRecurrenceEndDate("");
    } else {
      setRecurrenceEndDate(endDate);
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTimeSlot) {
      alert("Please select a time slot.");
      return;
    }

    console.log({
      sessionType,
      sessionName,
      date,
      selectedTimeSlot,
      selectedLocation,
      selectedParticipants,
      maxParticipants,
      recurringPattern,
      recurrenceEndDate,
    });
  };

  return (
    <Box className="create-session">
      <Typography variant="h4" color="primary" gutterBottom>
        Create New Session
      </Typography>

      <form onSubmit={handleSubmit} className="session-form">
        <FormControl fullWidth>
          <InputLabel>Session Type</InputLabel>
          <Select
            value={sessionType}
            onChange={(e) => setSessionType(e.target.value)}
            label="Session Type"
          >
            <MenuItem value="yoga">Yoga</MenuItem>
            <MenuItem value="personal training">Personal Training</MenuItem>
            <MenuItem value="zumba">Zumba</MenuItem>
            <MenuItem value="HIIT">HIIT</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Session Name"
          value={sessionName}
          onChange={(e) => setSessionName(e.target.value)}
          fullWidth
          required
        />

        <TextField
          label="Date"
          type="date"
          value={date}
          onChange={(e) => handleDateChange(e.target.value)}
          fullWidth
          required
          InputLabelProps={{ shrink: true }}
        />

<Box sx={{ width: "100%", mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Available Time Slots
        </Typography>
        <Grid container spacing={1}>
          {availableTimes.map((time, index) => (
            <Grid
              key={index}
              component="div"
              item
              xs={2}
              sx={{
                height: "40px",
                backgroundColor: selectedTime === time ? "blue" : "grey",
                color: "white",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                cursor: "pointer",
              }}
              onClick={() => handleSlotClick(time)}
            >
              {time}
            </Grid>
          ))}
        </Grid>
      </Box>

        <FormControl fullWidth>
          <InputLabel>Location</InputLabel>
          <Select
            value={selectedLocation}
            label="Location"
            onChange={(e) => setSelectedLocation(e.target.value)}
            required
          >
            {locations.map((location) => (
              <MenuItem key={location.id} value={location.id}>
                {location.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth>
          <InputLabel>Participants</InputLabel>
          <Select
            multiple
            value={selectedParticipants}
            label="Participants"
            onChange={(e) => {
              const target = e.target as unknown as HTMLSelectElement;
              const options = Array.from(target.selectedOptions);
              setSelectedParticipants(options.map((opt) => opt.value));
            }}
          >
            {participants.map((participant) => (
              <MenuItem key={participant.id} value={participant.id}>
                <Checkbox checked={selectedParticipants.indexOf(participant.id) > -1} />
                <ListItemText primary={participant.name} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          label="Max Participants"
          type="number"
          value={maxParticipants}
          onChange={(e) => setMaxParticipants(Number(e.target.value))}
          fullWidth
          required
          placeholder="1"
          error={maxParticipants !== undefined && maxParticipants <= 0}
          helperText={
            maxParticipants !== undefined && maxParticipants <= 0
              ? "Max participants cannot be zero or negative"
              : ""
          }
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
            InputLabelProps={{ shrink: true }}
          />
        )}

        <Button
          type="submit"
          variant="contained"
          color="primary"
          sx={{ mt: 2 }}
        >
          Create Session
        </Button>
      </form>
    </Box>
  );
};

export default CreateSession;
