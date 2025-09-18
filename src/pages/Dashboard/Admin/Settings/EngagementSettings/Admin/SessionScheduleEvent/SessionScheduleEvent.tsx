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
  Typography,
  FormControl,
  Select,
  MenuItem,
  Button,
  InputAdornment,
  Popover,
} from "@mui/material";
import { AccessTime } from "@mui/icons-material";
import {
  LocalizationProvider,
  StaticDatePicker,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import searchGif from "../../../../../../../assets/media/gif/search.gif";
import "./SessionScheduleEvent.scss";


interface Session {
  id: number;
  startDate: Dayjs;
  endDate: Dayjs;
  sessionName: string;
  location: string;
  estimatedAttendance: number;
  expectedBudget: number;
  payable: "Yes" | "No";
  status: "Pending" | "Approved" | "Rejected";
}

const mockSessions: Session[] = [
  { id: 1, startDate: dayjs("2025-06-15"), endDate: dayjs("2025-06-17"), sessionName: "Cricket Match", location: "RB Ground", estimatedAttendance: 50, expectedBudget: 25000, payable: "Yes", status: "Pending" },
  { id: 2, startDate: dayjs("2025-05-15"), endDate: dayjs("2025-05-15"), sessionName: "Mindfulness Workshop", location: "Slam Hall", estimatedAttendance: 25, expectedBudget: 15000, payable: "No", status: "Approved" },
  { id: 3, startDate: dayjs("2025-06-09"), endDate: dayjs("2025-06-09"), sessionName: "Strength Training", location: "Slam Hall", estimatedAttendance: 25, expectedBudget: 10000, payable: "No", status: "Rejected" },
];


const StatusIndicator: React.FC<{ status: "Pending" | "Approved" | "Rejected" }> = ({ status }) => (
  <Box className="status-indicator-cell">
    <Box className={`status-dot ${status.toLowerCase()}`} />
    <Typography component="span" className="status-text">
      {status}
    </Typography>
  </Box>
);

const SessionScheduleEvent: React.FC = () => {
  const [sessions] = useState<Session[]>(mockSessions);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [datePickerAnchorEl, setDatePickerAnchorEl] = useState<null | HTMLElement>(null);
  const [location, setLocation] = useState("All");
  const [status, setStatus] = useState("All");

  const handleDateButtonClick = (event: React.MouseEvent<HTMLElement>) => {
    setDatePickerAnchorEl(event.currentTarget);
  };

  const handleDatePickerClose = () => {
    setDatePickerAnchorEl(null);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box className="event-listing-card">
        <Box className="event-listing-header">
          <TextField
            placeholder="Search"
            variant="outlined"
            size="small"
            className="search-input-listing"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <img src={searchGif} alt="Search" className="search-gif-listing" />
                </InputAdornment>
              ),
            }}
          />
          <Box className="filters-container-listing">
            <Button
              onClick={handleDateButtonClick}
              className="filter-button-listing"
              variant="outlined"
              startIcon={<AccessTime />}
            >
              {selectedDate ? selectedDate.format("DD/MM/YYYY") : "Select Date"}
            </Button>
            <Popover
              open={Boolean(datePickerAnchorEl)}
              anchorEl={datePickerAnchorEl}
              onClose={handleDatePickerClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
              <StaticDatePicker
                displayStaticWrapperAs="desktop"
                value={selectedDate}
                onChange={(newValue) => {
                  setSelectedDate(newValue);
                  handleDatePickerClose();
                }}
              />
            </Popover>

            <FormControl size="small" className="filter-dropdown-listing">
              <Select value={location} onChange={(e) => setLocation(e.target.value)} displayEmpty>
                <MenuItem value="All" disabled>Location</MenuItem>
                <MenuItem value="Slam Hall">Slam Hall</MenuItem>
                <MenuItem value="RB Ground">RB Ground</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" className="filter-dropdown-listing">
              <Select value={status} onChange={(e) => setStatus(e.target.value)} displayEmpty>
                <MenuItem value="All" disabled>Status</MenuItem>
                <MenuItem value="Approved">Approved</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
        <TableContainer className="event-listing-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Session Name</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Estimated Attendance</TableCell>
                <TableCell>Expected Budget</TableCell>
                <TableCell>Payable</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sessions.map((row, index) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.startDate.format("DD/MM/YYYY")}</TableCell>
                  <TableCell>{row.endDate.format("DD/MM/YYYY")}</TableCell>
                  <TableCell>{row.sessionName}</TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>{row.estimatedAttendance}</TableCell>
                  <TableCell>₹{row.expectedBudget.toLocaleString()}</TableCell>
                  <TableCell>{row.payable}</TableCell>
                  <TableCell><StatusIndicator status={row.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </LocalizationProvider>
  );
};

export default SessionScheduleEvent;