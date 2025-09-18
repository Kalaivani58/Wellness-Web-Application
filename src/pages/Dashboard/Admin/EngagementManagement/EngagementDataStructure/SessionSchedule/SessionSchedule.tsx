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
} from "@mui/material";
import {
  DeleteOutline,
  Edit,
  Close,
  AccessTime, 

} from "@mui/icons-material";
import {
  LocalizationProvider,
  DatePicker,
  StaticDatePicker,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import "./SessionSchedule.scss";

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
}

const mockSessions: Session[] = [
  { id: 1, startDate: dayjs("2025-06-15"), endDate: dayjs("2025-06-17"), sessionName: "Cricket Match", location: "RB Ground", estimatedAttendance: 50, feedbackSent: "No", payable: "Yes", status: "Pending" },
  { id: 2, startDate: dayjs("2025-05-15"), endDate: dayjs("2025-05-15"), sessionName: "Mindfulness Workshop", location: "Slam Hall", estimatedAttendance: 25, feedbackSent: "Yes", payable: "No", status: "Approved" },
  { id: 3, startDate: dayjs("2025-06-09"), endDate: dayjs("2025-06-09"), sessionName: "Strength Training", location: "Slam Hall", estimatedAttendance: 25, feedbackSent: "No", payable: "No", status: "Rejected" },
];

const StatusIndicator: React.FC<{ status: "Pending" | "Approved" | "Rejected" }> = ({ status }) => (
  <Box className="status-indicator-cell">
    <Box className={`status-dot ${status.toLowerCase()}`} />
    <Typography component="span" className="status-text">
      {status}
    </Typography>
  </Box>
);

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
                    <TableCell>Location</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                    <TableCell>Est. Attendance</TableCell>
                    <TableCell>Feedback Sent</TableCell>
                    <TableCell>Payable</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell><TextField name="sessionName" value={editedData.sessionName} onChange={handleChange} variant="outlined" fullWidth /></TableCell>
                    <TableCell><TextField name="location" value={editedData.location} onChange={handleChange} variant="outlined" fullWidth /></TableCell>
                    <TableCell><DatePicker value={editedData.startDate} onChange={handleDateChange('startDate')} renderInput={(params) => <TextField {...params} fullWidth />} /></TableCell>
                    <TableCell><DatePicker value={editedData.endDate} onChange={handleDateChange('endDate')} renderInput={(params) => <TextField {...params} fullWidth />} /></TableCell>
                    <TableCell><TextField name="estimatedAttendance" type="number" value={editedData.estimatedAttendance} onChange={handleChange} variant="outlined" fullWidth /></TableCell>
                    <TableCell><FormControl variant="outlined" fullWidth><Select name="feedbackSent" value={editedData.feedbackSent} onChange={handleSelectChange}><MenuItem value="Yes">Yes</MenuItem><MenuItem value="No">No</MenuItem></Select></FormControl></TableCell>
                    <TableCell><FormControl variant="outlined" fullWidth><Select name="payable" value={editedData.payable} onChange={handleSelectChange}><MenuItem value="Yes">Yes</MenuItem><MenuItem value="No">No</MenuItem></Select></FormControl></TableCell>
                    <TableCell><FormControl variant="outlined" fullWidth><Select name="status" value={editedData.status} onChange={handleSelectChange}><MenuItem value="Pending">Pending</MenuItem><MenuItem value="Approved">Approved</MenuItem><MenuItem value="Rejected">Rejected</MenuItem></Select></FormControl></TableCell>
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

interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteSessionModal: React.FC<DeleteModalProps> = ({ open, onClose, onConfirm }) => (
  <Modal open={open} onClose={onClose}>
    <Box className="modal-container-session-del"><Box className="modal-card-session-del"><Box className="modal-header-session-del"><Typography className="modal-title-session-del">Confirm Deletion</Typography><IconButton onClick={onClose} size="small"><Close /></IconButton></Box><Typography>Are you sure you want to delete this session?</Typography><Box className="modal-footer-session-del"><Button variant="outlined" className="cancel-btn-session-del" onClick={onClose}>Cancel</Button><Button variant="contained" color="error" className="delete-btn-session-del" onClick={onConfirm}>Delete</Button></Box></Box></Box>
  </Modal>
);

const SessionSchedule: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>(mockSessions);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");
  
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

  const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleEditClick = (session: Session) => {
    setSelectedSession(session);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (session: Session) => {
    setSelectedSession(session);
    setDeleteModalOpen(true);
  };

  const handleSaveSession = (updatedSession: Session) => {
    setSessions(sessions.map(s => s.id === updatedSession.id ? updatedSession : s));
    setEditModalOpen(false);
    showAlert("Session updated successfully!", "success");
  };

  const handleConfirmDelete = () => {
    if (selectedSession) {
      setSessions(sessions.filter(s => s.id !== selectedSession.id));
      setDeleteModalOpen(false);
      showAlert("Session deleted successfully!", "success");
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity={alertSeverity} isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
      <Box className="session-schedule-card">
        <Box className="session-schedule-header">
          <TextField placeholder="Search" variant="outlined" size="small" className="search-input-session" InputProps={{ startAdornment: (<InputAdornment position="start"><img src={searchGif} alt="Search" className="search-gif-session" /></InputAdornment>),}} />
          <Box className="filters-container-session">
            
            <Button
              onClick={handleDateButtonClick}
              className="filter-button-session"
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
                 <MenuItem value="Approved">Planned</MenuItem>
                <MenuItem value="Approved">Approved</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
              </Select>
            </FormControl>

          </Box>
        </Box>
        <TableContainer className="session-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell><TableCell>Start Date</TableCell><TableCell>End Date</TableCell><TableCell>Session Name</TableCell><TableCell>Location</TableCell><TableCell>Estimated Attendance</TableCell><TableCell>Feedback Sent</TableCell><TableCell>Payable</TableCell><TableCell>Status</TableCell><TableCell>Action</TableCell>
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
                  <TableCell>{row.feedbackSent}</TableCell>
                  <TableCell>{row.payable}</TableCell>
                  <TableCell><StatusIndicator status={row.status} /></TableCell>
                  <TableCell><Box className="action-cell-session"><IconButton size="small" onClick={() => handleEditClick(row)}><Edit fontSize="small" /></IconButton><IconButton size="small" onClick={() => handleDeleteClick(row)}><DeleteOutline fontSize="small" /></IconButton></Box></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
      <EditSessionModal open={editModalOpen} onClose={() => setEditModalOpen(false)} session={selectedSession} onSave={handleSaveSession} />
      <DeleteSessionModal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={handleConfirmDelete} />
    </LocalizationProvider>
  );
};

export default SessionSchedule;