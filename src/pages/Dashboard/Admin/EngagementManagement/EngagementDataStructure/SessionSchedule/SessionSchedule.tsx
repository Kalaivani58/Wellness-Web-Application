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
  IconButton,
  Typography,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Modal,
  Button,
  InputAdornment,
  Popover,
  TablePagination
} from "@mui/material";
import {
  Edit,
  Close,
  AccessTime,
  HighlightOff,
  Check,
  CalendarMonth
} from "@mui/icons-material";
import {
  LocalizationProvider,
  StaticDatePicker,
  DateTimePicker 
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import "./SessionSchedule.scss";

const useUserRole = () => {
  return 'MD'; 
};


const LOCAL_STORAGE_KEY = 'scheduledSessions';
const updateLocalStorage = (sessions: Session[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sessions));
  window.dispatchEvent(new Event('sessionListUpdated'));
};

interface Session {
  id: number;
  startDate: Dayjs;
  endDate: Dayjs;
  sessionName: string;
  location: string;
  estimatedAttendance: number;
  feedbackSent: "Yes" | "No";
  payable: "Yes" | "No";
  status: "Pending" | "Approved" | "Rejected";
  cancelReason?: string;
  price?: string;
  targetMembers?: string;
  targetAudience?: string; 
  expectedBudget?: number;
}

const mockSessions: Session[] = [
  { id: 1, startDate: dayjs("2025-06-15T09:00"), endDate: dayjs("2025-06-17T18:00"), sessionName: "Cricket Match", location: "RB Ground", estimatedAttendance: 50, feedbackSent: "No", payable: "Yes", status: "Pending", price: "₹120", targetMembers: "All Members", cancelReason: "Minimum Bookings Not Met" },
  { id: 2, startDate: dayjs("2025-05-15T10:00"), endDate: dayjs("2025-05-15T12:00"), sessionName: "Mindfulness Workshop", location: "Slam Hall", estimatedAttendance: 25, feedbackSent: "Yes", payable: "No", status: "Approved", price: "---", targetMembers: "All Members", cancelReason: "Climate condition" },
  { id: 3, startDate: dayjs("2025-06-09T07:00"), endDate: dayjs("2025-06-09T08:00"), sessionName: "Strength Training", location: "Slam Hall", estimatedAttendance: 25, feedbackSent: "No", payable: "No", status: "Rejected", price: "---", targetMembers: "PT Members", cancelReason: "" },
  { id: 4, startDate: dayjs("2025-06-20T17:00"), endDate: dayjs("2025-06-20T18:00"), sessionName: "Yoga", location: "Slam Hall", estimatedAttendance: 20, feedbackSent: "No", payable: "No", status: "Pending", price: "---", targetMembers: "All Members", cancelReason: "" },
  { id: 5, startDate: dayjs("2025-06-21T18:00"), endDate: dayjs("2025-06-21T19:00"), sessionName: "Zumba", location: "Slam Hall", estimatedAttendance: 30, feedbackSent: "No", payable: "Yes", status: "Approved", price: "₹50", targetMembers: "All Members", cancelReason: "" },
  { id: 6, startDate: dayjs("2025-06-22T16:00"), endDate: dayjs("2025-06-22T17:30"), sessionName: "Karate", location: "RB Ground", estimatedAttendance: 15, feedbackSent: "No", payable: "Yes", status: "Pending", price: "₹100", targetMembers: "Kids", cancelReason: "" },
  { id: 7, startDate: dayjs("2025-06-23T18:00"), endDate: dayjs("2025-06-23T19:00"), sessionName: "Boxing", location: "Slam Hall", estimatedAttendance: 10, feedbackSent: "No", payable: "Yes", status: "Pending", price: "₹150", targetMembers: "Adults", cancelReason: "" },
  { id: 8, startDate: dayjs("2025-06-24T06:00"), endDate: dayjs("2025-06-24T07:00"), sessionName: "Swimming", location: "Pool", estimatedAttendance: 20, feedbackSent: "No", payable: "Yes", status: "Pending", price: "₹200", targetMembers: "All Members", cancelReason: "" },
  { id: 9, startDate: dayjs("2025-06-25T17:00"), endDate: dayjs("2025-06-25T19:00"), sessionName: "Badminton", location: "Court", estimatedAttendance: 4, feedbackSent: "No", payable: "Yes", status: "Pending", price: "₹100", targetMembers: "All Members", cancelReason: "" },
  { id: 10, startDate: dayjs("2025-06-26T17:00"), endDate: dayjs("2025-06-26T19:00"), sessionName: "Tennis", location: "Court", estimatedAttendance: 2, feedbackSent: "No", payable: "Yes", status: "Pending", price: "₹150", targetMembers: "All Members", cancelReason: "" },
  { id: 11, startDate: dayjs("2025-06-27T16:00"), endDate: dayjs("2025-06-27T18:00"), sessionName: "Football", location: "RB Ground", estimatedAttendance: 22, feedbackSent: "No", payable: "No", status: "Pending", price: "---", targetMembers: "All Members", cancelReason: "" },
];

const StatusIndicator: React.FC<{ status: "Pending" | "Approved" | "Rejected" }> = ({ status }) => (
  <Box className="status-indicator-cell">
    <Box className={`status-dot ${status.toLowerCase()}`} />
    <Typography component="span" className="status-text">
      {status}
    </Typography>
  </Box>
);

interface ReasonModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (reason: string) => void;
}

const CancelReasonModal: React.FC<ReasonModalProps> = ({ open, onClose, onSave }) => {
  const [reason, setReason] = useState("");

  const handleSave = () => {
    onSave(reason);
    setReason(""); 
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="modal-container-reason">
        <Box className="modal-card-reason">
          <Box className="modal-header-reason">
            <Typography className="modal-title-reason">Reason</Typography>
            <IconButton onClick={onClose} size="small"><Close /></IconButton>
          </Box>
          <Box className="modal-body-reason">
            <textarea 
              className="reason-textarea" 
              placeholder="Enter Reason" 
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Box>
          <Box className="modal-footer-reason">
            <Button 
              variant="contained" 
              className="save-btn-reason" 
              onClick={handleSave}
              endIcon={<Check fontSize="small"/>}
            >
              Save
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

interface EditModalProps {
  open: boolean;
  onClose: () => void;
  session: Session | null;
  onSave: (session: Session) => void;
}

const EditSessionModal: React.FC<EditModalProps> = ({ open, onClose, session, onSave }) => {
  const [editedData, setEditedData] = useState<Session | null>(session);

  useEffect(() => {
    if (session) {
      setEditedData(session);
    }
  }, [session]);

  const handleUpdateClick = () => {
    if (editedData) {
      onSave(editedData);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    if (editedData) {
      setEditedData({ ...editedData, [name]: value });
    }
  };

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    const { name, value } = event.target;
    if (editedData) {
      setEditedData({ ...editedData, [name]: value as any });
    }
  };
  
  const handleDateChange = (name: 'startDate' | 'endDate') => (newDate: Dayjs | null) => {
    if (editedData && newDate) {
      setEditedData({ ...editedData, [name]: newDate });
    }
  };

  if (!editedData) return null;

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="modal-container-session-edit">
        <Box className="modal-card-session-edit">
          <Box className="modal-header-session-edit">
            <Typography className="modal-title-session-edit">Edit Session Details</Typography>
            <IconButton onClick={onClose} className="close-btn-session-edit"><Close /></IconButton>
          </Box>
          <Box className="details-card-session-edit">
            <TableContainer className="form-layout-card">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Session Name</TableCell>
                    <TableCell>Target Members</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                    <TableCell>Est. Attendance</TableCell>
                    <TableCell>Feedback Sent</TableCell>
                    <TableCell>Payable</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Cancel Reason</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell><TextField name="sessionName" value={editedData.sessionName} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell><TextField name="targetMembers" value={editedData.targetMembers || ''} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell><TextField name="location" value={editedData.location} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell><TextField name="price" value={editedData.price || ''} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    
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
                    
                    <TableCell><TextField name="estimatedAttendance" type="number" value={editedData.estimatedAttendance} onChange={handleChange} variant="outlined" fullWidth size="small" /></TableCell>
                    <TableCell><FormControl variant="outlined" fullWidth size="small"><Select name="feedbackSent" value={editedData.feedbackSent || "No"} onChange={handleSelectChange}><MenuItem value="Yes">Yes</MenuItem><MenuItem value="No">No</MenuItem></Select></FormControl></TableCell>
                    <TableCell><FormControl variant="outlined" fullWidth size="small"><Select name="payable" value={editedData.payable} onChange={handleSelectChange}><MenuItem value="Yes">Yes</MenuItem><MenuItem value="No">No</MenuItem></Select></FormControl></TableCell>
                    <TableCell><FormControl variant="outlined" fullWidth size="small"><Select name="status" value={editedData.status} onChange={handleSelectChange}><MenuItem value="Pending">Pending</MenuItem><MenuItem value="Approved">Approved</MenuItem><MenuItem value="Rejected">Rejected</MenuItem></Select></FormControl></TableCell>
                    
                    <TableCell className="cancel-reason-input-cell">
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
          <Box className="modal-footer-session-edit">
            <Button variant="outlined" className="cancel-btn-session-edit" onClick={onClose}>Cancel</Button>
            <Button variant="contained" className="save-btn-session-edit" onClick={handleUpdateClick}>Update Session</Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

const SessionSchedule: React.FC = () => {
  const userRole = useUserRole();

  const loadInitialData = () => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored).map((s: any) => ({
        ...s,
        startDate: dayjs(s.startDate),
        endDate: dayjs(s.endDate)
      }));
    }
    updateLocalStorage(mockSessions);
    return mockSessions;
  };

  const [sessions, setSessions] = useState<Session[]>(loadInitialData);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [reasonModalOpen, setReasonModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");
  
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [datePickerAnchorEl, setDatePickerAnchorEl] = useState<null | HTMLElement>(null);
  const [location, setLocation] = useState("All");
  const [status, setStatus] = useState("All");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const handleStorageUpdate = () => {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored).map((s: any) => ({
                ...s,
                startDate: dayjs(s.startDate),
                endDate: dayjs(s.endDate)
            }));
            setSessions(parsed);
        }
    };
    window.addEventListener('sessionListUpdated', handleStorageUpdate);
    return () => window.removeEventListener('sessionListUpdated', handleStorageUpdate);
  }, []);

  const handleDateButtonClick = (event: React.MouseEvent<HTMLElement>) => setDatePickerAnchorEl(event.currentTarget);
  const handleDatePickerClose = () => setDatePickerAnchorEl(null);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleEditClick = (session: Session) => {
    setSelectedSession(session);
    setEditModalOpen(true);
  };

  const handleSaveSession = (updatedSession: Session) => {
    const newSessions = sessions.map(s => s.id === updatedSession.id ? updatedSession : s);
    setSessions(newSessions);
    updateLocalStorage(newSessions);
    setEditModalOpen(false);
    showAlert("Session updated successfully!", "success");
  };

  const handleCancelClick = (session: Session) => {
    setSelectedSession(session);
    setReasonModalOpen(true);
  };

  const handleSaveReason = (reason: string) => {
    if (selectedSession) {
      const updatedSessions = sessions.map(s => 
        s.id === selectedSession.id 
        ? { ...s, cancelReason: reason, status: "Rejected" as const }
        : s
      );
      setSessions(updatedSessions);
      updateLocalStorage(updatedSessions);
      setReasonModalOpen(false);
      showAlert("Cancellation reason updated!", "success");
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity={alertSeverity} isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
      
      <Box className="session-schedule-card">
        <Box className="session-schedule-header">
          <TextField placeholder="Search" variant="outlined" size="small" className="search-input-session" InputProps={{ startAdornment: (<InputAdornment position="start"><img src={searchGif} alt="Search" className="search-gif-session" /></InputAdornment>),}} />
          <Box className="filters-container-session">
            <Button onClick={handleDateButtonClick} className="filter-button-session" variant="outlined" startIcon={<AccessTime />}>
              {selectedDate ? selectedDate.format("DD/MM/YYYY") : "Select Date"}
            </Button>
            <Popover open={Boolean(datePickerAnchorEl)} anchorEl={datePickerAnchorEl} onClose={handleDatePickerClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
              <StaticDatePicker 
                displayStaticWrapperAs="desktop" 
                value={selectedDate} 
                onChange={(newValue) => { setSelectedDate(newValue); handleDatePickerClose(); }} 
                renderInput={(params) => <TextField {...params} />}
              />
            </Popover>
            <FormControl size="small" className="filter-dropdown-session">
              <Select value={location} onChange={(e) => setLocation(e.target.value)} displayEmpty>
                <MenuItem value="All" disabled>Location</MenuItem>
                <MenuItem value="Slam Hall">Slam Hall</MenuItem>
                <MenuItem value="RB Ground">RB Ground</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" className="filter-dropdown-session">
              <Select value={status} onChange={(e) => setStatus(e.target.value)} displayEmpty>
                <MenuItem value="All" disabled>Status</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Approved">Approved</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <TableContainer className="session-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Session Name</TableCell>
                <TableCell>Target Members</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Estimated Attendance</TableCell>
                <TableCell>Feedback Sent</TableCell>
                <TableCell>Payable</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Status</TableCell>
                
                {userRole === 'MD' && <TableCell>Cancel Reason</TableCell>}
                {(userRole === 'MD' || userRole === 'Admin') && <TableCell>Action</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {sessions
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((row, index) => (
                <TableRow key={row.id}>
                  <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                  <TableCell>{row.startDate.format("DD/MM/YYYY hh:mm A")}</TableCell>
                  <TableCell>{row.endDate.format("DD/MM/YYYY hh:mm A")}</TableCell>
                  <TableCell>{row.sessionName}</TableCell>
                  <TableCell>{row.targetMembers || row.targetAudience || "All"}</TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>{row.estimatedAttendance}</TableCell>
                  <TableCell>{row.feedbackSent || "No"}</TableCell>
                  <TableCell>{row.payable}</TableCell>
                  <TableCell>{row.price || "---"}</TableCell>
                  <TableCell><StatusIndicator status={row.status} /></TableCell>
                  
                  {userRole === 'MD' && (
                     <TableCell className="cancel-reason-cell">
                       {row.cancelReason || "---"}
                     </TableCell>
                  )}

                  {(userRole === 'MD' || userRole === 'Admin') && (
                    <TableCell>
                      <Box className="action-cell-session">
                        {userRole === 'MD' && (
                          <>
                             <IconButton size="small" onClick={() => handleCancelClick(row)}>
                               <HighlightOff fontSize="small" />
                             </IconButton>
                            <IconButton size="small" onClick={() => handleEditClick(row)}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </>
                        )}
                        <IconButton size="small">
                          <CalendarMonth fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10]}
          component="div"
          count={sessions.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Box>
      
      <EditSessionModal open={editModalOpen} onClose={() => setEditModalOpen(false)} session={selectedSession} onSave={handleSaveSession} />
      <CancelReasonModal open={reasonModalOpen} onClose={() => setReasonModalOpen(false)} onSave={handleSaveReason} />
      
    </LocalizationProvider>
  );
};

export default SessionSchedule;