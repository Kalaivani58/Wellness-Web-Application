import React, { useState } from "react";
import {
  Box,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Typography,
  FormControl,
  Select,
  MenuItem,
  InputAdornment,
  IconButton, // Added IconButton import for the action icon
} from "@mui/material";
import {
  Star,
  Sort as SortIcon,
  CalendarMonth, // Added CalendarMonth import for the reschedule icon
} from "@mui/icons-material";
import {
  LocalizationProvider,
  DateTimePicker,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import "./ActiveBookings.scss";

interface ActiveBookings {
  id: number;
  memberName: string;
  memberId: number;
  className: string;
  linkedPlan: "Yes" | "No";
  trainer: string;
  dateTime: Dayjs;
  location: string;
  price: string;
  paymentStatus: string;
  attendance: "Present" | "Absent";
  feedbackScore: number | null;
}

const mockBookings: ActiveBookings[] = [
  {
    id: 1,
    memberName: "Nithish",
    memberId: 848392,
    className: "Yoga",
    linkedPlan: "Yes",
    trainer: "Kamal",
    dateTime: dayjs("2025-07-21T07:00:00"),
    location: "1st Floor",
    price: "---",
    paymentStatus: "Nil",
    attendance: "Present",
    feedbackScore: 4.9
  },
  {
    id: 2,
    memberName: "Kalaivani",
    memberId: 848393,
    className: "HIIT Express",
    linkedPlan: "Yes",
    trainer: "Vimal",
    dateTime: dayjs("2025-07-21T07:00:00"),
    location: "1st Floor",
    price: "---",
    paymentStatus: "Nil",
    attendance: "Absent",
    feedbackScore: null
  },
  {
    id: 3,
    memberName: "Mithun",
    memberId: 848394,
    className: "Zumba",
    linkedPlan: "No",
    trainer: "Kamal",
    dateTime: dayjs("2025-07-21T07:00:00"),
    location: "2nd Floor",
    price: "₹500",
    paymentStatus: "Paid",
    attendance: "Present",
    feedbackScore: 3.9
  },
];

const FeedbackScore: React.FC<{ score: number | null }> = ({ score }) => {
  if (score === null) return <Typography component="span">--</Typography>;
  return (
    <Box className="feedback-score-cell">
      <Star className="feedback-star-icon" />
      <Typography component="span" className="feedback-score-text">
        {score.toFixed(1)} / 5
      </Typography>
    </Box>
  );
};

const ActiveBookings: React.FC = () => {
  const [bookings] = useState<ActiveBookings[]>(mockBookings);
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box className="class-schedule-card">
        <Box className="class-schedule-header">
          <TextField
            placeholder="Search"
            variant="outlined"
            size="small"
            className="search-input-schedule"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <img src={searchGif} alt="Search" className="search-gif-schedule" />
                </InputAdornment>
              ),
            }}
          />
          <Box className="filters-container-schedule">
            <FormControl size="small" className="filter-dropdown-schedule">
              <Select defaultValue="" displayEmpty>
                <MenuItem value=""><SortIcon className="sort-icon" /> Sort</MenuItem>
                <MenuItem value="asc">Ascending</MenuItem>
                <MenuItem value="desc">Descending</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" className="filter-dropdown-schedule">
              <Select defaultValue="" displayEmpty>
                <MenuItem value="">Class Name</MenuItem>
                <MenuItem value="Yoga">Yoga</MenuItem>
                <MenuItem value="HIIT Express">HIIT Express</MenuItem>
                <MenuItem value="Zumba">Zumba</MenuItem>
                <MenuItem value="Pilates Basics">Pilates Basics</MenuItem>
                <MenuItem value="CrossFit">CrossFit</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" className="filter-dropdown-schedule">
              <Select defaultValue="" displayEmpty>
                <MenuItem value="">Linked Plan</MenuItem>
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </Select>
            </FormControl>

            <DateTimePicker
              value={dateFilter}
              onChange={(newDate) => setDateFilter(newDate)}
              renderInput={(params) => (
                <TextField 
                  {...params} 
                  size="small" 
                  className="schedule-date-picker"
                  inputProps={{
                    ...params.inputProps,
                    placeholder: "Select Date"
                  }}
                />
              )}
            />

            <FormControl size="small" className="filter-dropdown-schedule">
              <Select defaultValue="" displayEmpty>
                <MenuItem value="">Payment Status</MenuItem>
                <MenuItem value="Paid">Paid</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Not Paid">Not Paid</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" className="filter-dropdown-schedule">
              <Select defaultValue="" displayEmpty>
                <MenuItem value="">Attendance</MenuItem>
                <MenuItem value="Present">Present</MenuItem>
                <MenuItem value="Absent">Absent</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
        <TableContainer className="schedule-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Member Name</TableCell>
                <TableCell>Member ID</TableCell>
                <TableCell>Class Name</TableCell>
                <TableCell>Linked Plan</TableCell>
                <TableCell>Trainer</TableCell>
                <TableCell>Date & Time</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Payment Status</TableCell>
                <TableCell>Attendance</TableCell>
                <TableCell>Feedback Score</TableCell>
                <TableCell>Action</TableCell> {/* ADDED: Action column header */}
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.map((row, index) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    <Box className="member-cell-schedule">
                      <Avatar className="member-avatar-schedule">{row.memberName.charAt(0)}</Avatar>
                      {row.memberName}
                    </Box>
                  </TableCell>
                  <TableCell>{row.memberId}</TableCell>
                  <TableCell>{row.className}</TableCell>
                  <TableCell>{row.linkedPlan}</TableCell>
                  <TableCell>{row.trainer}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Typography variant="body2">{row.dateTime.format("DD/MM/YYYY")}</Typography>
                        <Typography variant="caption" color="textSecondary">{row.dateTime.format("hh:mm A")}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>{row.price}</TableCell>
                  <TableCell>{row.paymentStatus}</TableCell>
                  <TableCell>{row.attendance}</TableCell>
                  <TableCell>
                    <FeedbackScore score={row.feedbackScore} />
                  </TableCell>
            
                  <TableCell>
                    <IconButton size="small">
                      <CalendarMonth fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </LocalizationProvider>
  );
};

export default ActiveBookings;