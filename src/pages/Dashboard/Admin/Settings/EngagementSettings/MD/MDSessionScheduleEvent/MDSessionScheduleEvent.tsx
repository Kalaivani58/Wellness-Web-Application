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
  InputAdornment,
  Modal,
  IconButton,
  SelectChangeEvent,
  Button,
} from "@mui/material";
import { Edit, CheckCircleOutline, HighlightOff, Close } from "@mui/icons-material";
import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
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
  targetAudience: string;
  estimatedAttendance: number;
  expectedBudget: number;
  price: number | string;
  payable: "Yes" | "No";
  status: "Pending" | "Approved" | "Rejected";
  cancelReason?: string;
  targetMembers?: string;
  feedbackSent?: "Yes" | "No";
}

const mockSessions: Session[] = [
  { id: 1, startDate: dayjs("2025-06-15T09:00"), endDate: dayjs("2025-06-15T11:00"), sessionName: "Cricket Match", location: "RB Ground", targetAudience: "Students", estimatedAttendance: 50, expectedBudget: 25000, price: 500, payable: "Yes", status: "Pending", cancelReason: "" },
  { id: 2, startDate: dayjs("2025-07-20T14:00"), endDate: dayjs("2025-07-20T16:00"), sessionName: "AI Seminar", location: "Auditorium", targetAudience: "Faculty", estimatedAttendance: 100, expectedBudget: 15000, price: 0, payable: "No", status: "Approved", cancelReason: "" },
];

const updateLocalStorage = (sessions: Session[]) => {
  localStorage.setItem('scheduledSessions', JSON.stringify(sessions));
  window.dispatchEvent(new Event('sessionListUpdated'));
};

interface MDEditSessionModalProps {
  open: boolean;
  onClose: () => void;
  session: Session | null;
  onSave: (session: Session) => void;
}

const MDEditSessionModal: React.FC<MDEditSessionModalProps> = ({ open, onClose, session, onSave }) => {
  const [editedData, setEditedData] = useState<Session | null>(session);

  useEffect(() => {
    setEditedData(session);
  }, [session]);

  if (!editedData) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditedData({ ...editedData, [name]: value });
  };

  const handleSelectChange = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;
    setEditedData({ ...editedData, [name]: value as any });
  };

  const handleDateChange = (name: 'startDate' | 'endDate') => (newValue: Dayjs | null) => {
    if (newValue) setEditedData({ ...editedData, [name]: newValue });
  };

  const handleUpdateClick = () => {
    if (editedData) {
      onSave(editedData);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="md-modal-container-session-edit">
        <Box className="md-modal-card-session-edit">
          <Box className="md-modal-header-session-edit">
            <Typography className="md-modal-title-session-edit">Edit Session Details</Typography>
            <IconButton onClick={onClose} className="md-close-btn-session-edit"><Close /></IconButton>
          </Box>
          <Box className="md-details-card-session-edit">
            <TableContainer className="md-form-layout-card">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Session Name</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                    <TableCell>Target Audience</TableCell>
                    <TableCell>Est. Attendance</TableCell>
                    <TableCell>Exp. Budget</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Payable</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Cancel Reason</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell><TextField name="sessionName" value={editedData.sessionName} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell><TextField name="location" value={editedData.location} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell>
                      <DateTimePicker 
                        value={editedData.startDate} 
                        onChange={handleDateChange('startDate')} 
                        renderInput={(params) => <TextField {...params} fullWidth size="small" />} 
                      />
                    </TableCell>
                    <TableCell>
                      <DateTimePicker 
                        value={editedData.endDate} 
                        onChange={handleDateChange('endDate')} 
                        renderInput={(params) => <TextField {...params} fullWidth size="small" />} 
                      />
                    </TableCell>
                    <TableCell>
                       <FormControl fullWidth size="small">
                          <Select name="targetAudience" value={editedData.targetAudience || "All"} onChange={handleSelectChange} displayEmpty>
                            <MenuItem value="Students">Students</MenuItem>
                            <MenuItem value="Faculty">Faculty</MenuItem>
                            <MenuItem value="Staff">Staff</MenuItem>
                            <MenuItem value="All">All</MenuItem>
                          </Select>
                       </FormControl>
                    </TableCell>
                    <TableCell><TextField name="estimatedAttendance" type="number" value={editedData.estimatedAttendance} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell><TextField name="expectedBudget" type="number" value={editedData.expectedBudget} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell><TextField name="price" value={editedData.price || 0} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell>
                      <FormControl fullWidth size="small">
                        <Select name="payable" value={editedData.payable} onChange={handleSelectChange}>
                          <MenuItem value="Yes">Yes</MenuItem>
                          <MenuItem value="No">No</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>
                    <TableCell>
                      <FormControl fullWidth size="small">
                        <Select name="status" value={editedData.status} onChange={handleSelectChange}>
                          <MenuItem value="Pending">Pending</MenuItem>
                          <MenuItem value="Approved">Approved</MenuItem>
                          <MenuItem value="Rejected">Rejected</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>
                    <TableCell className="md-cancel-reason-input-cell">
                      <TextField 
                        name="cancelReason" 
                        value={editedData.cancelReason || ''} 
                        onChange={handleChange} 
                        variant="outlined" 
                        fullWidth 
                        size="small"
                        multiline
                        rows={2}
                      />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
          <Box className="md-modal-footer-session-edit">
             <Button variant="outlined" className="md-cancel-btn-session-edit" onClick={onClose}>Cancel</Button>
             <Button variant="contained" className="md-save-btn-session-edit" onClick={handleUpdateClick}>Save Changes</Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

const MDSessionScheduleEvent: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [location, setLocation] = useState("All");
  const [status, setStatus] = useState("All");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const loadSessions = () => {
    const stored = localStorage.getItem('scheduledSessions');
    if (!stored) {
      updateLocalStorage(mockSessions);
      setSessions(mockSessions);
    } else {
      const parsed = JSON.parse(stored).map((s: any) => ({
        ...s,
        startDate: dayjs(s.startDate),
        endDate: dayjs(s.endDate)
      }));
      setSessions(parsed);
    }
  };

  useEffect(() => {
    loadSessions();
    const handleUpdate = () => loadSessions();
    window.addEventListener('sessionListUpdated', handleUpdate);
    return () => window.removeEventListener('sessionListUpdated', handleUpdate);
  }, []);

  const handleTableStatusChange = (id: number, newStatus: "Approved" | "Rejected") => {
    const updatedSessions = sessions.map(s => s.id === id ? { ...s, status: newStatus } : s);
    setSessions(updatedSessions);
    updateLocalStorage(updatedSessions);
    setAlertMessage(`Session status updated to ${newStatus}!`);
    setIsAlertVisible(true);
  };
  
  const handleEditClick = (session: Session) => {
    setSelectedSession(session);
    setEditModalOpen(true);
  };

  const handleSaveSession = (updatedSession: Session) => {
    const updatedSessions = sessions.map(s => s.id === updatedSession.id ? updatedSession : s);
    setSessions(updatedSessions);
    updateLocalStorage(updatedSessions);
    setEditModalOpen(false);
    setAlertMessage("Session details updated successfully!");
    setIsAlertVisible(true);
  };

  const StatusDisplay = ({ status }: { status: string }) => {
    const statusLower = status.toLowerCase();
    return (
      <Box className="status-indicator-cell">
        <Box className={`status-dot ${statusLower}`}></Box>
        <Typography className="status-text">{status}</Typography>
      </Box>
    );
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity="success" isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
      <Box className="md-event-listing-card">
        <Box className="md-event-listing-header">
          <TextField placeholder="Search" variant="outlined" size="small" className="md-search-input-listing" InputProps={{ startAdornment: (<InputAdornment position="start"><img src={searchGif} alt="Search" className="md-search-gif-listing" /></InputAdornment>), }} />
          <Box className="md-filters-container-listing">
            <DateTimePicker 
              value={selectedDate} 
              onChange={(newDate) => setSelectedDate(newDate)} 
              renderInput={(params) => <TextField {...params} size="small" label="Select Date & Time" />} 
            />
            <FormControl size="small" className="md-filter-dropdown-listing"><Select value={location} onChange={(e) => setLocation(e.target.value)} displayEmpty><MenuItem value="All" disabled>Location</MenuItem><MenuItem value="Slam Hall">Slam Hall</MenuItem><MenuItem value="RB Ground">RB Ground</MenuItem></Select></FormControl>
            <FormControl size="small" className="md-filter-dropdown-listing"><Select value={status} onChange={(e) => setStatus(e.target.value)} displayEmpty><MenuItem value="All" disabled>Status</MenuItem><MenuItem value="Approved">Approved</MenuItem><MenuItem value="Pending">Pending</MenuItem><MenuItem value="Rejected">Rejected</MenuItem></Select></FormControl>
          </Box>
        </Box>
        <TableContainer className="md-event-listing-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell><TableCell>Start Date</TableCell><TableCell>End Date</TableCell><TableCell>Session Name</TableCell><TableCell>Location</TableCell><TableCell>Target Audience</TableCell><TableCell>Est. Attendance</TableCell><TableCell>Exp. Budget</TableCell><TableCell>Price</TableCell><TableCell>Payable</TableCell><TableCell>Accept/Reject</TableCell><TableCell>Edit</TableCell>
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
                  <TableCell>{row.targetAudience || row.targetMembers}</TableCell>
                  <TableCell>{row.estimatedAttendance}</TableCell>
                  <TableCell>₹{row.expectedBudget ? row.expectedBudget.toLocaleString() : "0"}</TableCell>
                  <TableCell>₹{row.price}</TableCell>
                  <TableCell>{row.payable}</TableCell>
                  <TableCell>
                    {row.status === 'Pending' ? (
                      <Box className="action-cell-icons">
                        <IconButton size="small" onClick={() => handleTableStatusChange(row.id, 'Approved')}><CheckCircleOutline className="accept-icon" /></IconButton>
                        <IconButton size="small" onClick={() => handleTableStatusChange(row.id, 'Rejected')}><HighlightOff className="reject-icon" /></IconButton>
                      </Box>
                    ) : (
                      <StatusDisplay status={row.status} />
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
      <MDEditSessionModal open={editModalOpen} onClose={() => setEditModalOpen(false)} session={selectedSession} onSave={handleSaveSession} />
    </LocalizationProvider>
  );
};

export default MDSessionScheduleEvent;