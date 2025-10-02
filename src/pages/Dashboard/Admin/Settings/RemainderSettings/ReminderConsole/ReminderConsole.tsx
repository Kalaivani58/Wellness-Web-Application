import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Card,
  Select,
  MenuItem,
  FormControl,
  SelectChangeEvent,
  Modal,
  Fade,
  Alert,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { Dayjs } from "dayjs";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import ReminderPreviewModal from "./ReminderPreviewModal/ReminderPreviewModal";
import "./ReminderConsole.scss";

export interface Reminder {
  id: number;
  name: string;
  createdOn: string;
  type: string;
  activePeriod: string;
  status: string;
  audience: string;
  count: number;
}

const initialReminderData: Reminder[] = [
  { id: 1, name: "Remainder Name-1", createdOn: "23-06-25 / 9:00 AM", type: "Action-Oriented", activePeriod: "24-06-25 to 30-06-25", status: "Active", audience: "All", count: 100 },
  { id: 2, name: "Remainder Name-2", createdOn: "23-06-25 / 9:00 AM", type: "Informational", activePeriod: "24-06-25 to 30-06-25", status: "Active", audience: "All", count: 100 },
  { id: 3, name: "Remainder Name-3", createdOn: "23-06-25 / 9:00 AM", type: "Action-Oriented", activePeriod: "24-06-25 to 30-06-25", status: "Active", audience: "All", count: 100 },
  { id: 4, name: "Remainder Name-4", createdOn: "23-06-25 / 9:00 AM", type: "Escalation", activePeriod: "24-06-25 to 30-06-25", status: "Active", audience: "All", count: 100 },
  { id: 5, name: "Remainder Name-5", createdOn: "23-06-25 / 9:00 AM", type: "Action-Oriented", activePeriod: "24-06-25 to 30-06-25", status: "Active", audience: "All", count: 100 },
];

interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteConfirmationModal: React.FC<DeleteModalProps> = ({ open, onClose, onConfirm }) => (
  <Modal open={open} onClose={onClose}>
    <Box className="modal-container-survey-del">
      <Box className="modal-card-survey-del">
        <Box className="modal-header-survey-del">
          <Typography className="modal-title-survey-del">Confirm Deletion</Typography>
          <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
        </Box>
        <Typography>Are you sure you want to delete this reminder?</Typography>
        <Box className="modal-footer-survey-del">
          <Button variant="outlined" className="cancel-btn-survey-del" onClick={onClose}>Cancel</Button>
          <Button variant="contained" color="error" className="delete-btn-survey-del" onClick={onConfirm}>Delete</Button>
        </Box>
      </Box>
    </Box>
  </Modal>
);

const ReminderConsole = () => {
  const [reminders, setReminders] = useState<Reminder[]>(initialReminderData);
  const [service, setService] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reminderToDelete, setReminderToDelete] = useState<Reminder | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");

  useEffect(() => {
    if (isAlertVisible) {
      const timer = setTimeout(() => setIsAlertVisible(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [isAlertVisible]);

  const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleServiceChange = (event: SelectChangeEvent<string>) => setService(event.target.value);
  const handleDateChange = (newDate: Dayjs | null) => setSelectedDate(newDate);

  const handlePreviewOpen = (reminder: Reminder) => {
    setSelectedReminder(reminder);
    setIsPreviewOpen(true);
  };

  const handlePreviewClose = () => {
    setIsPreviewOpen(false);
    setSelectedReminder(null);
  };

  const handleDeleteClick = (reminder: Reminder) => {
    setReminderToDelete(reminder);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (reminderToDelete) {
      setReminders(reminders.filter((r) => r.id !== reminderToDelete.id));
      showAlert("Reminder deleted successfully!", "success");
      setIsDeleteModalOpen(false);
      setReminderToDelete(null);
    }
  };

  const filteredReminders = reminders.filter((reminder) =>
    reminder.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box className="reminder-console-page">
      <Fade in={isAlertVisible}>
        <Box className="custom-alert-container">
          <Alert severity={alertSeverity} onClose={() => setIsAlertVisible(false)}>
            {alertMessage}
          </Alert>
        </Box>
      </Fade>
      <Box className="reminder-console-container">
        <Box className="header-section">
          <Typography variant="h4" className="page-title">Reminder Console</Typography>
          <Box className="header-actions">
            <TextField
              placeholder="Search" variant="outlined" size="small"
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchGif} alt="search" className="search-icon-remainder-console" />
                  </InputAdornment>
                ),
              }}
            />
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Created Date" value={selectedDate} onChange={handleDateChange}
                renderInput={(params) => <TextField {...params} size="small" />}
              />
            </LocalizationProvider>
          </Box>
        </Box>

        <FormControl size="small" className="service-type-filter">
          <Select displayEmpty value={service} onChange={handleServiceChange} className="service-dropdown">
            <MenuItem value="" disabled>Service Types</MenuItem>
            <MenuItem value="Pre-Sale">Pre-Sale</MenuItem>
            <MenuItem value="Membership">Membership</MenuItem>
            <MenuItem value="PT Renewal">PT Renewal</MenuItem>
            <MenuItem value="Classes">Classes</MenuItem>
          </Select>
        </FormControl>

        <Box className="reminders-grid">
          <Box className="scroll-container">
            {filteredReminders.map((reminder) => (
              <Card key={reminder.id} className="reminder-card">
                <Box className="reminder-card-content">
                  <Typography variant="h6" className="reminder-name">{reminder.name}</Typography>
                  <Box className="reminder-details">
                    <DetailItem label="Created On" value={reminder.createdOn} />
                    <DetailItem label="Remainder Type" value={reminder.type} />
                    <DetailItem label="Active Period" value={reminder.activePeriod} />
                    <DetailItem label="Status" value={reminder.status} />
                    <DetailItem label="Audience" value={reminder.audience} />
                    <DetailItem label="Count" value={reminder.count} />
                  </Box>
                </Box>
                <Box className="reminder-card-actions">
                  <Button
                    className="preview-button" variant="outlined"
                    startIcon={<VisibilityOutlinedIcon />}
                    onClick={() => handlePreviewOpen(reminder)}
                  >
                    Preview
                  </Button>
                  <IconButton className="delete-button" size="small" onClick={() => handleDeleteClick(reminder)}>
                    <DeleteOutlineIcon />
                  </IconButton>
                </Box>
              </Card>
            ))}
          </Box>
        </Box>
      </Box>
      <ReminderPreviewModal
        isOpen={isPreviewOpen}
        onClose={handlePreviewClose}
        reminderData={selectedReminder}
      />
      <DeleteConfirmationModal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
};

const DetailItem = ({ label, value }: { label: string; value: string | number }) => (
  <Box className="detail-item">
    <Typography component="span" className="detail-label">{label}</Typography>
    <Typography component="span" className="detail-colon">:</Typography>
    <Typography component="span" className="detail-value">{value}</Typography>
  </Box>
);

export default ReminderConsole;