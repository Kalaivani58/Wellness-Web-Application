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
  Avatar,
  IconButton,
  Typography,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Modal,
  Button,
  InputAdornment,
} from "@mui/material";
import {
  DeleteOutline,
 Edit, 
  Close,
  Star,
  Sort as SortIcon,
} from "@mui/icons-material";
import {
  LocalizationProvider,
  DateTimePicker,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import "./ClassSchedule.scss";

interface ClassBooking {
  id: number;
  memberName: string;
  memberId: number;
  className: string;
  linkedPlan: "Yes" | "No";
  planType: "Plan Based" | "Individual";
  dateTime: Dayjs;
  paymentStatus: "Plan" | "Direct" | "Trial";
  attendance: "Present" | "Absent";
  feedbackScore: number | null;
}

const mockBookings: ClassBooking[] = [
  { id: 1, memberName: "Nithish", memberId: 848392, className: "Yoga", linkedPlan: "Yes", planType: "Plan Based", dateTime: dayjs("2025-07-21T07:00:00"), paymentStatus: "Plan", attendance: "Present", feedbackScore: 4.9 },
  { id: 2, memberName: "Kalaivani", memberId: 848393, className: "HIIT Express", linkedPlan: "No", planType: "Individual", dateTime: dayjs("2025-07-21T07:00:00"), paymentStatus: "Direct", attendance: "Absent", feedbackScore: null },
  { id: 3, memberName: "Mithun", memberId: 848394, className: "Zumba", linkedPlan: "Yes", planType: "Plan Based", dateTime: dayjs("2025-07-21T07:00:00"), paymentStatus: "Trial", attendance: "Present", feedbackScore: 3.9 },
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

interface EditModalProps {
  open: boolean;
  onClose: () => void;
  booking: ClassBooking | null;
  onSave: (booking: ClassBooking) => void;
}

const EditBookingModal: React.FC<EditModalProps> = ({ open, onClose, booking, onSave }) => {
  const [editedData, setEditedData] = useState<ClassBooking | null>(booking);
  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (booking) {
      setEditedData(booking);
      setErrors({});
    }
  }, [booking]);

  const validate = (): boolean => {
    if (!editedData) return false;
    const newErrors: { [key: string]: boolean } = {};
    if (!editedData.memberName.trim()) newErrors.memberName = true;
    if (!editedData.memberId) newErrors.memberId = true;
    if (!editedData.className.trim()) newErrors.className = true;
    if (!editedData.dateTime) newErrors.dateTime = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdateClick = () => {
    if (validate() && editedData) {
      onSave(editedData);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    if (editedData) {
        let newValue: any = value;
        if (name === 'feedbackScore') {
            if (value === '') {
                newValue = null;
            } else {
                let score = parseFloat(value);
                if (score > 5) score = 5;
                if (score < 0) score = 0;
                newValue = score;
            }
        }
        setEditedData({ ...editedData, [name]: newValue });
    }
  };

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    const { name, value } = event.target;
    if (editedData) {
      setEditedData({ ...editedData, [name]: value as any });
    }
  };

  const handleDateChange = (newDate: Dayjs | null) => {
    if (editedData && newDate) {
      setEditedData({ ...editedData, dateTime: newDate });
    }
  };

  if (!editedData) return null;

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="modal-container-schedule-edit">
        <Box className="modal-card-schedule-edit">
          <Box className="modal-header-schedule-edit">
            <Typography className="modal-title-schedule-edit">Edit Class Schedule</Typography>
            <IconButton onClick={onClose} className="close-btn-schedule-edit"><Close /></IconButton>
          </Box>
          <Box className="inner-card-schedule-edit">
            <TableContainer className="form-content-card">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Member Name</TableCell>
                    <TableCell>Member ID</TableCell>
                    <TableCell>Class Name</TableCell>
                    <TableCell>Linked Plan</TableCell>
                    <TableCell>Plan Type</TableCell>
                    <TableCell>Date & Time</TableCell>
                    <TableCell>Payment Status</TableCell>
                    <TableCell>Attendance</TableCell>
                    <TableCell>Feedback Score</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <TextField name="memberName" value={editedData.memberName} onChange={handleChange} variant="outlined" fullWidth required error={!!errors.memberName} />
                    </TableCell>
                    <TableCell>
                      <TextField name="memberId" type="number" value={editedData.memberId} onChange={handleChange} variant="outlined" fullWidth required error={!!errors.memberId} />
                    </TableCell>
                    <TableCell>
                      <TextField name="className" value={editedData.className} onChange={handleChange} variant="outlined" fullWidth required error={!!errors.className} />
                    </TableCell>
                    <TableCell>
                      <FormControl variant="outlined" fullWidth required>
                        <Select name="linkedPlan" value={editedData.linkedPlan} onChange={handleSelectChange}><MenuItem value="Yes">Yes</MenuItem><MenuItem value="No">No</MenuItem></Select>
                      </FormControl>
                    </TableCell>
                    <TableCell>
                      <FormControl variant="outlined" fullWidth required>
                        <Select name="planType" value={editedData.planType} onChange={handleSelectChange}><MenuItem value="Plan Based">Plan Based</MenuItem><MenuItem value="Individual">Individual</MenuItem></Select>
                      </FormControl>
                    </TableCell>
                    <TableCell>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                         <DateTimePicker value={editedData.dateTime} onChange={handleDateChange} renderInput={(params) => <TextField {...params} variant="outlined" fullWidth required error={!!errors.dateTime} />} />
                      </LocalizationProvider>
                    </TableCell>
                    <TableCell>
                      <FormControl variant="outlined" fullWidth required>
                        <Select name="paymentStatus" value={editedData.paymentStatus} onChange={handleSelectChange}><MenuItem value="Plan">Plan</MenuItem><MenuItem value="Direct">Direct</MenuItem><MenuItem value="Trial">Trial</MenuItem></Select>
                      </FormControl>
                    </TableCell>
                    <TableCell>
                      <FormControl variant="outlined" fullWidth required>
                        <Select name="attendance" value={editedData.attendance} onChange={handleSelectChange}><MenuItem value="Present">Present</MenuItem><MenuItem value="Absent">Absent</MenuItem></Select>
                      </FormControl>
                    </TableCell>
                    <TableCell>
                      <TextField name="feedbackScore" type="number" value={editedData.feedbackScore ?? ""} onChange={handleChange} variant="outlined" fullWidth inputProps={{ step: "0.1", min: "0", max: "5" }} />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
          <Box className="modal-footer-schedule-edit">
            <Button variant="outlined" className="cancel-btn-schedule-edit" onClick={onClose}>Cancel</Button>
            <Button variant="contained" className="save-btn-schedule-edit" onClick={handleUpdateClick}>Update</Button>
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

const DeleteConfirmationModal: React.FC<DeleteModalProps> = ({ open, onClose, onConfirm }) => (
  <Modal open={open} onClose={onClose}>
    <Box className="modal-container-schedule-del"><Box className="modal-card-schedule-del"><Box className="modal-header-schedule-del"><Typography className="modal-title-schedule-del">Confirm Deletion</Typography><IconButton onClick={onClose} size="small"><Close /></IconButton></Box><Typography>Are you sure you want to delete this booking?</Typography><Box className="modal-footer-schedule-del"><Button variant="outlined" className="cancel-btn-schedule-del" onClick={onClose}>Cancel</Button><Button variant="contained" color="error" className="delete-btn-schedule-del" onClick={onConfirm}>Delete</Button></Box></Box></Box>
  </Modal>
);

const ClassSchedule: React.FC = () => {
  const [bookings, setBookings] = useState<ClassBooking[]>(mockBookings);
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<ClassBooking | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");

  const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleEditClick = (booking: ClassBooking) => {
    setSelectedBooking(booking);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (booking: ClassBooking) => {
    setSelectedBooking(booking);
    setDeleteModalOpen(true);
  };

  const handleSaveBooking = (updatedBooking: ClassBooking) => {
    setBookings(bookings.map(b => b.id === updatedBooking.id ? updatedBooking : b));
    setEditModalOpen(false);
    showAlert("Schedule updated successfully!", "success");
  };

  const handleConfirmDelete = () => {
    if (selectedBooking) {
      setBookings(bookings.filter(b => b.id !== selectedBooking.id));
      setDeleteModalOpen(false);
      showAlert("Booking deleted successfully!", "success");
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity={alertSeverity} isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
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
              <Select defaultValue="" displayEmpty><MenuItem value=""><SortIcon className="sort-icon" /> Sort</MenuItem><MenuItem value="asc">Ascending</MenuItem><MenuItem value="desc">Descending</MenuItem></Select>
            </FormControl>
            <FormControl size="small" className="filter-dropdown-schedule">
              <Select defaultValue="" displayEmpty><MenuItem value="">Plan Type</MenuItem><MenuItem value="Plan Based">Plan Based</MenuItem><MenuItem value="Individual">Individual</MenuItem></Select>
            </FormControl>
            <DateTimePicker
              value={dateFilter}
              onChange={(newDate) => setDateFilter(newDate)}
              renderInput={(params) => <TextField {...params} size="small" label="Select Date & Time" />}
            />
            <FormControl size="small" className="filter-dropdown-schedule">
              <Select defaultValue="" displayEmpty><MenuItem value="">Payment Status</MenuItem><MenuItem value="Plan">Plan</MenuItem><MenuItem value="Direct">Direct</MenuItem><MenuItem value="Trial">Trial</MenuItem></Select>
            </FormControl>
            <FormControl size="small" className="filter-dropdown-schedule">
              <Select defaultValue="" displayEmpty><MenuItem value="">Attendance</MenuItem><MenuItem value="Present">Present</MenuItem><MenuItem value="Absent">Absent</MenuItem></Select>
            </FormControl>
          </Box>
        </Box>
        <TableContainer className="schedule-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell><TableCell>Member Name</TableCell><TableCell>Member ID</TableCell><TableCell>Class Name</TableCell><TableCell>Linked Plan</TableCell><TableCell>Plan Type</TableCell><TableCell>Date & Time</TableCell><TableCell>Payment Status</TableCell><TableCell>Attendance</TableCell><TableCell>Feedback Score</TableCell><TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.map((row, index) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell><Box className="member-cell-schedule"><Avatar className="member-avatar-schedule">{row.memberName.charAt(0)}</Avatar>{row.memberName}</Box></TableCell>
                  <TableCell>{row.memberId}</TableCell>
                  <TableCell>{row.className}</TableCell>
                  <TableCell>{row.linkedPlan}</TableCell>
                  <TableCell>{row.planType}</TableCell>
                  <TableCell>{row.dateTime.format("DD/MM/YYYY hh:mm A")}</TableCell>
                  <TableCell>{row.paymentStatus}</TableCell>
                  <TableCell>{row.attendance}</TableCell>
                  <TableCell><FeedbackScore score={row.feedbackScore} /></TableCell>
                  <TableCell><Box className="action-cell-schedule"><IconButton size="small" onClick={() => handleEditClick(row)}><Edit fontSize="small" /></IconButton><IconButton size="small" onClick={() => handleDeleteClick(row)}><DeleteOutline fontSize="small" /></IconButton></Box></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
      <EditBookingModal open={editModalOpen} onClose={() => setEditModalOpen(false)} booking={selectedBooking} onSave={handleSaveBooking} />
      <DeleteConfirmationModal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={handleConfirmDelete} />
    </LocalizationProvider>
  );
};

export default ClassSchedule;