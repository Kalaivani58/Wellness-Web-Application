// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import {
//   TextField,
//   Select,
//   MenuItem,
//   Button,
//   InputLabel,
//   FormControl,
//   Checkbox,
//   ListItemText,
//   Typography,
//   Box,
//   Grid,
// } from "@mui/material";
// import { Event, Group, Repeat, LocationOn } from "@mui/icons-material";
// import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
// import "./CreateSession.scss";

// interface Location {
//   id: string;
//   name: string;
// }

// interface Participant {
//   id: string;
//   name: string;
// }

// interface TimeSlot {
//   id: string;
//   start: string;
//   end: string;
// }

// const CreateSession: React.FC = () => {
//   const [sessionType, setSessionType] = useState("");
//   const [sessionName, setSessionName] = useState("");
//   const [date, setDate] = useState("");
//   const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
//   const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
//   const [selectedLocation, setSelectedLocation] = useState("");
//   const [locations, setLocations] = useState<Location[]>([]);
//   const [participants, setParticipants] = useState<Participant[]>([]);
//   const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
//   const [maxParticipants, setMaxParticipants] = useState<number | undefined>();
//   const [recurringPattern, setRecurringPattern] = useState("");
//   const [recurrenceEndDate, setRecurrenceEndDate] = useState("");

//   useEffect(() => {
//     fetchLocations();
//     fetchParticipants();
//   }, []);

//   useEffect(() => {
//     if (date) {
//       fetchTimeSlots(date);
//     }
//   }, [date]);

//   const fetchLocations = async () => {
//     try {
//       const sampleLocations: Location[] = [
//         { id: "1", name: "New York" },
//         { id: "2", name: "Los Angeles" },
//         { id: "3", name: "Chicago" },
//         { id: "4", name: "Houston" },
//         { id: "5", name: "Phoenix" },
//       ];
//       setLocations(sampleLocations);
//     } catch (error) {
//       alert("Failed to fetch locations");
//     }
//   };

//   const fetchParticipants = async () => {
//     try {
//       const sampleParticipants: Participant[] = [
//         { id: "1", name: "John Doe" },
//         { id: "2", name: "Jane Smith" },
//         { id: "3", name: "Alice Johnson" },
//         { id: "4", name: "Bob Brown" },
//         { id: "5", name: "Charlie Davis" },
//       ];
//       setParticipants(sampleParticipants);
//     } catch (error) {
//       alert("Failed to fetch participants");
//     }
//   };

//   const fetchTimeSlots = async (selectedDate: string) => {
//     try {
//       const sampleTimeSlots = [
//         { id: "1", start: "9:00 AM", end: "9:30 AM" },
//         { id: "2", start: "10:00 AM", end: "10:30 AM" },
//         { id: "3", start: "10:30 AM", end: "11:00 AM" },
//         { id: "4", start: "12:30 PM", end: "1:00 PM" },
//         { id: "5", start: "1:30 PM", end: "2:00 PM" },
//       ];
//       setTimeSlots(sampleTimeSlots);
//     } catch (error) {
//       alert("Failed to fetch time slots");
//     }
//   };

//   const handleDateChange = (selectedDate: string) => {
//     const today = new Date();
//     const chosenDate = new Date(selectedDate);
//     today.setHours(0, 0, 0, 0);

//     if (chosenDate < today) {
//       alert("The chosen date is in the past. Please select a valid date.");
//       setDate("");
//       return;
//     }

//     setDate(selectedDate);
//   };

//   const handleRecurrenceEndDateChange = (endDate: string) => {
//     const startDate = new Date(date);
//     const endDateObj = new Date(endDate);

//     if (endDateObj <= startDate) {
//       alert("Recurrence end date must be after the session date.");
//       setRecurrenceEndDate("");
//     } else {
//       setRecurrenceEndDate(endDate);
//     }
//   };

//   const handleTimeSlotSelection = (timeSlotId: string) => {
//     setSelectedTimeSlot(timeSlotId);
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedTimeSlot) {
//       alert("Please select a time slot.");
//       return;
//     }

//     console.log({
//       sessionType,
//       sessionName,
//       date,
//       selectedTimeSlot,
//       selectedLocation,
//       selectedParticipants,
//       maxParticipants,
//       recurringPattern,
//       recurrenceEndDate,
//     });
//   };

//   return (
//     <Box className="create-session">
//       <Typography variant="h4" color="primary" gutterBottom>
//         Create New Session
//       </Typography>

//       <form onSubmit={handleSubmit} className="session-form">
//         <FormControl fullWidth>
//           <InputLabel>Session Type</InputLabel>
//           <Select
//             value={sessionType}
//             onChange={(e) => setSessionType(e.target.value)}
//             label="Session Type"
//           >
//             <MenuItem value="yoga">Yoga</MenuItem>
//             <MenuItem value="personal training">Personal Training</MenuItem>
//             <MenuItem value="zumba">Zumba</MenuItem>
//             <MenuItem value="HIIT">HIIT</MenuItem>
//           </Select>
//         </FormControl>

//         <TextField
//           label="Session Name"
//           value={sessionName}
//           onChange={(e) => setSessionName(e.target.value)}
//           fullWidth
//           required
//         />

//         <TextField
//           label="Date"
//           type="date"
//           value={date}
//           onChange={(e) => handleDateChange(e.target.value)}
//           fullWidth
//           required
//           InputLabelProps={{ shrink: true }}
//         />

//         <Box sx={{ width: "100%", mt: 4 }}>
//           <Typography variant="h6" gutterBottom>
//             Available Time Slots
//           </Typography>
//           <Grid container spacing={1}>
//             {timeSlots.map((slot) => (
//               <Grid
//                 key={slot.id}
//                 item
//                 xs={3}
//                 sx={{
//                   height: "40px",
//                   backgroundColor: selectedTimeSlot === slot.id ? "blue" : "grey",
//                   color: "white",
//                   display: "flex",
//                   justifyContent: "center",
//                   alignItems: "center",
//                   cursor: "pointer",
//                 }}
//                 onClick={() => handleTimeSlotSelection(slot.id)}
//               >
//                 {`${slot.start} - ${slot.end}`}
//               </Grid>
//             ))}
//           </Grid>
//         </Box>

//         <FormControl fullWidth>
//           <InputLabel>Location</InputLabel>
//           <Select
//             value={selectedLocation}
//             label="Location"
//             onChange={(e) => setSelectedLocation(e.target.value)}
//             required
//           >
//             {locations.map((location) => (
//               <MenuItem key={location.id} value={location.id}>
//                 {location.name}
//               </MenuItem>
//             ))}
//           </Select>
//         </FormControl>

//         <FormControl fullWidth>
//           <InputLabel>Participants</InputLabel>
//           <Select
//             multiple
//             value={selectedParticipants}
//             label="Participants"
//             onChange={(e) => {
//               const target = e.target as unknown as HTMLSelectElement;
//               const options = Array.from(target.selectedOptions);
//               setSelectedParticipants(options.map((opt) => opt.value));
//             }}
//           >
//             {participants.map((participant) => (
//               <MenuItem key={participant.id} value={participant.id}>
//                 <Checkbox checked={selectedParticipants.indexOf(participant.id) > -1} />
//                 <ListItemText primary={participant.name} />
//               </MenuItem>
//             ))}
//           </Select>
//         </FormControl>

//         <TextField
//           label="Max Participants"
//           type="number"
//           value={maxParticipants}
//           onChange={(e) => setMaxParticipants(Number(e.target.value))}
//           fullWidth
//           required
//           placeholder="1"
//           error={maxParticipants !== undefined && maxParticipants <= 0}
//           helperText={
//             maxParticipants !== undefined && maxParticipants <= 0
//               ? "Max participants cannot be zero or negative"
//               : ""
//           }
//         />

//         <FormControl fullWidth>
//           <InputLabel>Recurring Pattern</InputLabel>
//           <Select
//             value={recurringPattern}
//             label="Recurring Pattern"
//             onChange={(e) => setRecurringPattern(e.target.value)}
//           >
//             <MenuItem value="none">None</MenuItem>
//             <MenuItem value="daily">Daily</MenuItem>
//             <MenuItem value="weekly">Weekly</MenuItem>
//             <MenuItem value="monthly">Monthly</MenuItem>
//           </Select>
//         </FormControl>

//         {recurringPattern && recurringPattern !== "none" && (
//           <TextField
//             label="Recurrence End Date"
//             type="date"
//             value={recurrenceEndDate}
//             onChange={(e) => handleRecurrenceEndDateChange(e.target.value)}
//             fullWidth
//             InputLabelProps={{ shrink: true }}
//           />
//         )}

//         <Button
//           type="submit"
//           variant="contained"
//           color="primary"
//           sx={{ mt: 2 }}
//         >
//           Create Session
//         </Button>
//       </form>
//     </Box>
//   );
// };

// export default CreateSession;










// import React, { useEffect, useState } from 'react';
// import { Box, Grid, Typography } from '@mui/material';

// interface TimelineProps {
//   availableSlots: string[]; // Array of available time slots (e.g. ['9:00 AM', '10:00 AM'])
// }

// const CreateSession: React.FC<TimelineProps> = () => {
//   const [timeSlots, setTimeSlots] = useState<string[]>([]);
//   const [availableSlots] = useState<string[]>(['9:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '5:00 PM']);

//   useEffect(() => {
//     // Example time slots array for a 12-hour period (from 12 AM to 12 PM)
//     const allTimeSlots = [
//       '12:00 AM', '1:00 AM', '2:00 AM', '3:00 AM', '4:00 AM', '5:00 AM',
//       '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
//       '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM',
//       '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM',
//     ];
//     setTimeSlots(allTimeSlots);
//   }, []);

//   // Function to group time slots in pairs of start and end time
//   const groupTimeSlots = (timeSlots: string[]) => {
//     const groupedSlots: string[] = [];
//     for (let i = 0; i < timeSlots.length - 1; i++) {
//       const start = timeSlots[i];
//       const end = timeSlots[i + 1];
//       groupedSlots.push(`${start}`);
//     }
//     return groupedSlots;
//   };

//   const groupedTimeSlots = groupTimeSlots(timeSlots);

//   return (
//     <Box sx={{ width: '100%', mt: 4 }}>
//       <Typography variant="h6" gutterBottom>
//         Available Time Slots
//       </Typography>
//       <Grid container spacing={1} justifyContent="center" alignItems="center">
//         {groupedTimeSlots.map((slot, index) => (
//           <Grid
//             key={index}
//             item
//             xs={0.5}
//             sx={{
//               height: '20px', // Adjusted height to fit the label below
//               backgroundColor: availableSlots.some((availableSlot) =>
//                 slot.includes(availableSlot) // Check if the time range includes any available slot
//               ) ? 'red' : 'grey',
//               color: 'white',
//               display: 'flex',
//               justifyContent: 'center',
//               alignItems: 'center',
//               cursor: 'pointer',
//               textAlign: 'center',
//               border:"2px solid black",
//               flexDirection: 'column', // Stack the time label below
//             }}
//             onClick={() => alert(`Selected slot: ${slot}`)}
//           >
//             {/* Grid Item */}
//           </Grid>
//         ))}
//       </Grid>

//       {/* Display Time Slots Below the Grid */}
//       <Grid container spacing={1}>
//         {groupedTimeSlots.map((slot, index) => (
//           <Grid key={index} item xs={0.5}>
//             <Typography variant="caption" sx={{fontSize: '8.9px'}}>{slot}</Typography>
//           </Grid>
//         ))}
//       </Grid>
//     </Box>
//   );
// };

// export default CreateSession;






import React, { useEffect, useState } from 'react';
import { Box, Grid, Typography } from '@mui/material';

interface TimelineProps {
  availableSlots: { start: string; end: string }[]; 
}

const CreateSession: React.FC<TimelineProps> = () => {
  const [timeSlots, setTimeSlots] = useState<string[]>([]);

  useEffect(() => {
    // Example time slots array for a 12-hour period (from 12 AM to 12 PM)
    const allTimeSlots = [
      '12:00 AM', '1:00 AM', '2:00 AM', '3:00 AM', '4:00 AM', '5:00 AM',
      '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
      '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM',
      '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM',
    ];
    setTimeSlots(allTimeSlots);
  }, []);

  // Function to convert time string to index (e.g., '9:00 AM' to index 9)
  const timeToIndex = (time: string) => {
    const timeMap: { [key: string]: number } = {
      '12:00 AM': 0, '1:00 AM': 1, '2:00 AM': 2, '3:00 AM': 3, '4:00 AM': 4, '5:00 AM': 5,
      '6:00 AM': 6, '7:00 AM': 7, '8:00 AM': 8, '9:00 AM': 9, '10:00 AM': 10, '11:00 AM': 11,
      '12:00 PM': 12, '1:00 PM': 13, '2:00 PM': 14, '3:00 PM': 15, '4:00 PM': 16, '5:00 PM': 17,
      '6:00 PM': 18, '7:00 PM': 19, '8:00 PM': 20, '9:00 PM': 21, '10:00 PM': 22, '11:00 PM': 23,
    };
    return timeMap[time];
  };

  // Function to mark available slots as red
  const markAvailableSlots = (availableSlots: { start: string; end: string }[]) => {
    const markedSlots: boolean[] = Array(timeSlots.length).fill(false); // Create an array of 24 (for each hour)

    availableSlots.forEach(({ start, end }) => {
      const startIndex = timeToIndex(start); // Get the index of the start time
      const endIndex = timeToIndex(end); // Get the index of the end time

      // Mark the corresponding grids
      for (let i = startIndex; i <= endIndex; i++) {
        if (i === startIndex) {
          // For the first grid (if the start time isn't exactly the hour, color part of the grid)
          const startMinutes = parseInt(start.split(':')[1].split(' ')[0]);
          if (startMinutes < 60) {
            const partialGridColor = startMinutes / 60; // Color proportionally
            markedSlots[i] = partialGridColor > 0.5; // Mark the grid as partially red
          }
        } else if (i === endIndex) {
          // For the last grid (color only part of the grid if the end time is not exactly the hour)
          const endMinutes = parseInt(end.split(':')[1].split(' ')[0]);
          if (endMinutes < 60) {
            const partialGridColor = endMinutes / 60;
            markedSlots[i] = partialGridColor > 0.5; // Color the last grid partially
          }
        } else {
          // Mark full grids in between
          markedSlots[i] = true;
        }
      }
    });

    return markedSlots;
  };

  const availableSlots = [
    { start: '9:00 AM', end: '9:30 AM' },
    { start: '10:18 AM', end: '12:13 PM' },
    // Add more available slots as needed
  ];

  const markedSlots = markAvailableSlots(availableSlots);

  return (
    <Box sx={{ width: '100%', mt: 4 }}>
      <Typography variant="h6" gutterBottom>
        Available Time Slots
      </Typography>
      <Grid container spacing={1} justifyContent="center" alignItems="center">
        {timeSlots.map((slot, index) => (
          <Grid
            key={index}
            item
            xs={0.5}
            sx={{
              height: '60px', // Height of each grid
              backgroundColor: markedSlots[index] ? 'red' : 'grey', // Apply red for marked slots
              color: 'white',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              cursor: 'pointer',
              textAlign: 'center',
              border: '2px solid black',
            }}
            onClick={() => alert(`Selected slot: ${slot}`)}
          >
            {/* Grid Item */}
          </Grid>
        ))}
      </Grid>

      {/* Display Time Slots Below the Grid */}
      <Grid container spacing={1}>
        {timeSlots.map((slot, index) => (
          <Grid key={index} item xs={0.5}>
            <Typography variant="caption" sx={{ fontSize: '8.9px' }}>
              {slot}
            </Typography>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default CreateSession;


