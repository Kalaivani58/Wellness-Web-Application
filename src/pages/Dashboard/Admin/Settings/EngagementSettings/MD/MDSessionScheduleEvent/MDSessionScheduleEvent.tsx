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
  Typography,
  FormControl,
  Select,
  MenuItem,
  Button,
  InputAdornment,
  Popover,
  Modal,
  IconButton,
  SelectChangeEvent,
} from "@mui/material";
import { AccessTime, Edit, CheckCircleOutline, HighlightOff, Close } from "@mui/icons-material"; // Re-added CheckCircleOutline and HighlightOff
import { LocalizationProvider, StaticDatePicker, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import searchGif from "../../../../../../../assets/media/gif/search.gif";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";
import "./MDSessionScheduleEvent.scss";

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

const EditEventModal: React.FC<{ open: boolean; onClose: () => void; session: Session | null; onSave: (session: Session) => void; }> = ({ open, onClose, session, onSave }) => {
  const [editedData, setEditedData] = useState<Session | null>(session);

  useEffect(() => { setEditedData(session); }, [session]);

  if (!editedData) return null;

  const handleUpdateClick = () => onSave(editedData);
  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setEditedData({ ...editedData, [name]: value });
  };
  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    const { name, value } = event.target;
    setEditedData({ ...editedData, [name]: value as any });
  };
  const handleDateChange = (name: 'startDate' | 'endDate') => (newDate: Dayjs | null) => {
    if (newDate) {
      setEditedData({ ...editedData, [name]: newDate });
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="md-modal-container-event-edit">
        <Box className="md-modal-card-event-edit">
          <Box className="md-modal-header-event-edit">
            <Typography className="md-modal-title-event-edit">Edit Session Details</Typography>
            <IconButton onClick={onClose} className="md-close-btn-event-edit"><Close /></IconButton>
          </Box>
          <Box className="md-details-card-event-edit">
            <TableContainer className="md-form-layout-card">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Session Name</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                    <TableCell>Est. Attendance</TableCell>
                    <TableCell>Exp. Budget</TableCell>
                    <TableCell>Payable</TableCell>
                    <TableCell>Status</TableCell> {/* Status is still editable in the modal */}
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell><TextField name="sessionName" value={editedData.sessionName} onChange={handleChange} variant="outlined" fullWidth /></TableCell>
                    <TableCell><TextField name="location" value={editedData.location} onChange={handleChange} variant="outlined" fullWidth /></TableCell>
                    <TableCell>
                      <DatePicker
                        value={editedData.startDate}
                        onChange={handleDateChange('startDate')}
                        renderInput={(params) => <TextField {...params} variant="outlined" fullWidth />}
                      />
                    </TableCell>
                    <TableCell>
                      <DatePicker
                        value={editedData.endDate}
                        onChange={handleDateChange('endDate')}
                        renderInput={(params) => <TextField {...params} variant="outlined" fullWidth />}
                      />
                    </TableCell>
                    <TableCell><TextField name="estimatedAttendance" type="number" value={editedData.estimatedAttendance} onChange={handleChange} variant="outlined" fullWidth /></TableCell>
                    <TableCell><TextField name="expectedBudget" type="number" value={editedData.expectedBudget} onChange={handleChange} variant="outlined" fullWidth /></TableCell>
                    <TableCell><FormControl variant="outlined" fullWidth><Select name="payable" value={editedData.payable} onChange={handleSelectChange}><MenuItem value="Yes">Yes</MenuItem><MenuItem value="No">No</MenuItem></Select></FormControl></TableCell>
                    <TableCell>
                      <FormControl variant="outlined" fullWidth>
                        <Select name="status" value={editedData.status} onChange={handleSelectChange}>
                          <MenuItem value="Pending">Pending</MenuItem>
                          <MenuItem value="Approved">Approved</MenuItem>
                          <MenuItem value="Rejected">Rejected</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
          <Box className="md-modal-footer-event-edit">
            <Button variant="outlined" className="md-cancel-btn-event-edit" onClick={onClose}>Cancel</Button>
            <Button variant="contained" className="md-save-btn-event-edit" onClick={handleUpdateClick}>Update Session</Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};


const MDSessionScheduleEvent: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>(mockSessions);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [datePickerAnchorEl, setDatePickerAnchorEl] = useState<null | HTMLElement>(null);
  const [location, setLocation] = useState("All");
  const [status, setStatus] = useState("All");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const showAlert = (message: string) => {
    setAlertMessage(message);
    setIsAlertVisible(true);
  };

  const handleDateButtonClick = (event: React.MouseEvent<HTMLElement>) => setDatePickerAnchorEl(event.currentTarget);
  const handleDatePickerClose = () => setDatePickerAnchorEl(null);

  const handleEditClick = (session: Session) => {
    setSelectedSession(session);
    setEditModalOpen(true);
  };

  // Function to handle direct Accept/Reject actions in the table
  const handleTableStatusChange = (sessionId: number, newStatus: "Approved" | "Rejected") => {
    setSessions(sessions.map(s => s.id === sessionId ? { ...s, status: newStatus } : s));
    showAlert(`Session status updated to ${newStatus}!`);
  };
  
  const handleSaveSession = (updatedSession: Session) => {
    setSessions(sessions.map(s => s.id === updatedSession.id ? updatedSession : s));
    setEditModalOpen(false);
    showAlert("Session details updated successfully!");
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity="success" isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
      <Box className="md-event-listing-card">
        <Box className="md-event-listing-header">
          <TextField placeholder="Search" variant="outlined" size="small" className="md-search-input-listing" InputProps={{ startAdornment: (<InputAdornment position="start"><img src={searchGif} alt="Search" className="md-search-gif-listing" /></InputAdornment>), }} />
          <Box className="md-filters-container-listing">
            <Button onClick={handleDateButtonClick} className="md-filter-button-listing" variant="outlined" startIcon={<AccessTime />}>
              {selectedDate ? selectedDate.format("DD/MM/YYYY") : "Select Date"}
            </Button>
            <Popover open={Boolean(datePickerAnchorEl)} anchorEl={datePickerAnchorEl} onClose={handleDatePickerClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
              <StaticDatePicker displayStaticWrapperAs="desktop" value={selectedDate} onChange={(newValue) => { setSelectedDate(newValue); handleDatePickerClose(); }} />
            </Popover>
            <FormControl size="small" className="md-filter-dropdown-listing"><Select value={location} onChange={(e) => setLocation(e.target.value)} displayEmpty><MenuItem value="All" disabled>Location</MenuItem><MenuItem value="Slam Hall">Slam Hall</MenuItem><MenuItem value="RB Ground">RB Ground</MenuItem></Select></FormControl>
            <FormControl size="small" className="md-filter-dropdown-listing"><Select value={status} onChange={(e) => setStatus(e.target.value)} displayEmpty><MenuItem value="All" disabled>Status</MenuItem><MenuItem value="Approved">Approved</MenuItem><MenuItem value="Pending">Pending</MenuItem><MenuItem value="Rejected">Rejected</MenuItem></Select></FormControl>
          </Box>
        </Box>
        <TableContainer className="md-event-listing-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell><TableCell>Start Date</TableCell><TableCell>End Date</TableCell><TableCell>Session Name</TableCell><TableCell>Location</TableCell><TableCell>Estimated Attendance</TableCell><TableCell>Expected Budget</TableCell><TableCell>Payable</TableCell><TableCell>Accept/Reject</TableCell><TableCell>Edit</TableCell> {/* Reverted to Accept/Reject header */}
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
                  <TableCell>
                    {/* Re-added Accept/Reject icons for Pending status */}
                    {row.status === 'Pending' ? (
                      <Box className="action-cell-icons">
                        <IconButton size="small" onClick={() => handleTableStatusChange(row.id, 'Approved')}><CheckCircleOutline className="accept-icon" /></IconButton>
                        <IconButton size="small" onClick={() => handleTableStatusChange(row.id, 'Rejected')}><HighlightOff className="reject-icon" /></IconButton>
                      </Box>
                    ) : (
                       // Display current status for Approved/Rejected sessions
                       <Typography className={`status-text-${row.status.toLowerCase()}`}>{row.status}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => handleEditClick(row)}><Edit fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
      <EditEventModal open={editModalOpen} onClose={() => setEditModalOpen(false)} session={selectedSession} onSave={handleSaveSession} />
    </LocalizationProvider>
  );
};

export default MDSessionScheduleEvent;