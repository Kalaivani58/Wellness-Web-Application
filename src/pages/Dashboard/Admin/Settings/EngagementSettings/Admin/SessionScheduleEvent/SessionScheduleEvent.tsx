import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  InputAdornment,
  Typography
} from "@mui/material";
import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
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
  targetAudience: string;
  estimatedAttendance: number;
  expectedBudget: number;
  price: number | string;
  payable: "Yes" | "No";
  status: "Pending" | "Approved" | "Rejected";
  mediaFile?: string | null;
}

const mockSessions: Session[] = [
  { 
    id: 1, 
    startDate: dayjs("2025-06-15T09:00"), 
    endDate: dayjs("2025-06-15T11:00"), 
    sessionName: "Cricket Match", 
    location: "RB Ground", 
    targetAudience: "Students", 
    estimatedAttendance: 50, 
    expectedBudget: 25000, 
    price: 500, 
    payable: "Yes", 
    status: "Pending",
    mediaFile: "https://via.placeholder.com/600x400?text=Cricket+Event"
  },
  { 
    id: 2, 
    startDate: dayjs("2025-07-20T14:00"), 
    endDate: dayjs("2025-07-20T16:00"), 
    sessionName: "AI Seminar", 
    location: "Auditorium", 
    targetAudience: "Faculty", 
    estimatedAttendance: 100, 
    expectedBudget: 15000, 
    price: 0, 
    payable: "No", 
    status: "Approved",
    mediaFile: "https://via.placeholder.com/600x400?text=AI+Seminar"
  },
];

const updateLocalStorage = (sessions: Session[]) => {
  localStorage.setItem('scheduledSessions', JSON.stringify(sessions));
  window.dispatchEvent(new Event('sessionListUpdated'));
};

const SessionScheduleEvent: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);

  const loadSessions = () => {
    const stored = localStorage.getItem('scheduledSessions');
    if (!stored) {
      updateLocalStorage(mockSessions);
      setSessions(mockSessions);
    } else {
      const parsed = JSON.parse(stored).map((s: any) => {
        const mockRef = mockSessions.find((m) => m.id === s.id);
        return {
          ...s,
          startDate: dayjs(s.startDate),
          endDate: dayjs(s.endDate),
          mediaFile: s.mediaFile || s.mediaUrl || mockRef?.mediaFile
        };
      });
      setSessions(parsed);
    }
  };

  useEffect(() => {
    loadSessions();
    const handleUpdate = () => loadSessions();
    window.addEventListener('sessionListUpdated', handleUpdate);
    return () => window.removeEventListener('sessionListUpdated', handleUpdate);
  }, []);

  const handleViewImage = (imageData: string) => {
    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.title = "Media Viewer";
      
      Object.assign(newWindow.document.body.style, {
        margin: "0",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f5f5f5",
        height: "100vh",
      });

      const img = newWindow.document.createElement("img");
      img.src = imageData;
      
      Object.assign(img.style, {
        maxWidth: "100%",
        maxHeight: "100%",
        boxShadow: "0 0 10px rgba(0,0,0,0.2)",
      });

      newWindow.document.body.appendChild(img);
    }
  };

  const StatusIndicator = ({ status }: { status: string }) => {
    const statusLower = status.toLowerCase();
    return (
      <Box className="status-indicator-cell">
        <Box className={`status-dot ${statusLower}`}></Box>
        <span className="status-text">{status}</span>
      </Box>
    );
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
                  <img src={searchGif} alt="Search" width={20} />
                </InputAdornment>
              ), 
            }} 
          />
          <Box className="filters-container-listing">
            <DateTimePicker 
              value={selectedDate} 
              onChange={(newDate) => setSelectedDate(newDate)} 
              renderInput={(params) => <TextField {...params} size="small" label="Filter Date" />} 
            />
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
                <TableCell>Target Audience</TableCell>
                <TableCell>Est. Attendance</TableCell>
                <TableCell>Exp. Budget</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Payable</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Media</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sessions.map((row, index) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.startDate.format("DD/MM/YYYY hh:mm A")}</TableCell>
                  <TableCell>{row.endDate.format("DD/MM/YYYY hh:mm A")}</TableCell>
                  <TableCell>{row.sessionName}</TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>{row.targetAudience}</TableCell>
                  <TableCell>{row.estimatedAttendance}</TableCell>
                  <TableCell>₹{row.expectedBudget ? row.expectedBudget.toLocaleString() : "0"}</TableCell>
                  <TableCell>₹{row.price ? row.price.toLocaleString() : "0"}</TableCell>
                  <TableCell>{row.payable}</TableCell>
                  <TableCell><StatusIndicator status={row.status} /></TableCell>
                  <TableCell>
                    {row.mediaFile ? (
                      <Box className="media-cell-container">
                        <img 
                          src={row.mediaFile} 
                          alt="Media" 
                          className="table-thumbnail" 
                          onClick={() => handleViewImage(row.mediaFile!)}
                        />
                      </Box>
                    ) : (
                      <Typography variant="caption" color="textSecondary">No Media</Typography>
                    )}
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

export default SessionScheduleEvent;