import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Box,
  Typography,
  Dialog,
  Button,
  Modal,
  SelectChangeEvent,
} from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import {
  Tune as TuneIcon,
  SwapVert as SwapVertIcon,
  Sync as SyncIcon,
  CalendarToday as CalendarTodayIcon,
  DeleteOutline as DeleteOutlineIcon,
  EditOutlined as EditOutlinedIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { Dayjs } from 'dayjs';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';
import searchGif from "../../../../../../assets/media/gif/search.gif";
import './RemainderComponent.scss';

interface Reminder {
  id: number;
  name: string;
  service: string;
  audience: string;
  type: string;
  mode: string;
  triggerDate: string;
  expiryDate: string;
  status: 'Active' | 'Expired';
}

const remindersData: Reminder[] = [
  { id: 1, name: 'Membership Renewal Due in 7 Days', service: 'Membership', audience: 'Upgrade offers', type: 'Action-Oriented', mode: 'In App, Email', triggerDate: '15/06/2025 10:30 AM', expiryDate: '16/06/2025 10:30 AM', status: 'Active' },
  { id: 2, name: 'PT Session Tomorrow', service: 'PT Session', audience: 'PT Members', type: 'Informational', mode: 'In App', triggerDate: '15/06/2025 11:00 AM', expiryDate: '16/06/2025 11:00 AM', status: 'Active' },
  { id: 3, name: 'Inventory Audit Pending', service: 'Inventory', audience: 'Operational', type: 'Escalation', mode: 'Email', triggerDate: '15/06/2025 09:15 AM', expiryDate: '16/06/2025 09:15 AM', status: 'Expired' },
];

const StatusDisplay: React.FC<{ status: Reminder['status'] }> = ({ status }) => (
  <Box className={`rem-status-cell ${status.toLowerCase()}`}>
    <span className="rem-status-dot" />
    <Typography variant="body2" component="span">{status}</Typography>
  </Box>
);

interface EditModalProps {
  open: boolean;
  onClose: () => void;
  reminder: Reminder | null;
  onSave: (reminder: Reminder) => void;
}

const EditReminderModal: React.FC<EditModalProps> = ({ open, onClose, reminder, onSave }) => {
  const [editedData, setEditedData] = useState<Reminder | null>(reminder);

  useEffect(() => {
    setEditedData(reminder);
  }, [reminder]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if (editedData) {
      setEditedData({ ...editedData, [name]: value });
    }
  };

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    const { name, value } = event.target;
    if (editedData) {
      setEditedData({ ...editedData, [name]: value as Reminder['status'] });
    }
  };

  const handleUpdateClick = () => {
    if (editedData) {
      onSave(editedData);
    }
  };

  if (!editedData) return null;

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="rem-modal-container-remainder-edit">
        <Box className="rem-modal-card-remainder-edit">
          <Box className="rem-modal-header-remainder-edit">
            <Typography className="rem-modal-title-remainder-edit">Edit Reminder</Typography>
            <IconButton onClick={onClose} className="rem-close-btn-remainder-edit"><CloseIcon /></IconButton>
          </Box>
          <Box className="rem-inner-card-remainder-edit">
            <Box className="rem-form-content-card">
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Reminder Name</TableCell>
                      <TableCell>Service</TableCell>
                      <TableCell>Target Audience</TableCell>
                      <TableCell>Reminder Type</TableCell>
                      <TableCell>Mode</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <TextField name="name" value={editedData.name} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <TextField name="service" value={editedData.service} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <TextField name="audience" value={editedData.audience} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <TextField name="type" value={editedData.type} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <TextField name="mode" value={editedData.mode} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <FormControl variant="outlined" fullWidth>
                          <Select name="status" value={editedData.status} onChange={handleSelectChange}>
                            <MenuItem value="Active">Active</MenuItem>
                            <MenuItem value="Expired">Expired</MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
          <Box className="rem-modal-footer-remainder-edit">
            <Button variant="outlined" className="rem-cancel-btn-remainder-edit" onClick={onClose}>Cancel</Button>
            <Button variant="contained" className="rem-save-btn-remainder-edit" onClick={handleUpdateClick}>Update</Button>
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
    <Box className="rem-modal-container-del">
      <Box className="rem-modal-card-del">
        <Box className="rem-modal-header-del">
          <Typography className="rem-modal-title-del">Confirm Deletion</Typography>
          <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
        </Box>
        <Typography>Are you sure you want to delete this reminder?</Typography>
        <Box className="rem-modal-footer-del">
          <Button variant="outlined" className="rem-cancel-btn" onClick={onClose}>Cancel</Button>
          <Button variant="contained" color="error" className="rem-delete-btn" onClick={onConfirm}>Delete</Button>
        </Box>
      </Box>
    </Box>
  </Modal>
);

const RemainderComponent = () => {
  const [reminders, setReminders] = useState<Reminder[]>(remindersData);
  const [serviceType, setServiceType] = useState('all');
  const [date, setDate] = useState<Dayjs | null>(null);
  const [reminderType, setReminderType] = useState('all');
  const [status, setStatus] = useState('all');
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");

  const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleEditClick = (reminder: Reminder) => {
    setSelectedReminder(reminder);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (reminder: Reminder) => {
    setSelectedReminder(reminder);
    setDeleteModalOpen(true);
  };

  const handleSaveReminder = (updatedReminder: Reminder) => {
    setReminders(reminders.map(r => r.id === updatedReminder.id ? updatedReminder : r));
    setEditModalOpen(false);
    showAlert("Reminder updated successfully!", "success");
  };

  const handleConfirmDelete = () => {
    if (selectedReminder) {
      setReminders(reminders.filter(r => r.id !== selectedReminder.id));
      setDeleteModalOpen(false);
      showAlert("Reminder deleted successfully!", "success");
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="rem-remainder-page-container">
        <Card className="rem-remainder-table-card">
          <CardContent>
            <Box className="rem-table-header">
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search"
                className="rem-search-field"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <img src={searchGif} alt="search" className="rem-search-icon-remainder" />
                    </InputAdornment>
                  ),
                }}
              />
              <Box className="rem-filters-container">
                <FormControl variant="outlined" className="rem-filter-select">
                  <Select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    startAdornment={
                      <InputAdornment position="start">
                        <TuneIcon />
                      </InputAdornment>
                    }
                  >
                    <MenuItem value="all">Service Type</MenuItem>
                    <MenuItem value="PT Session">PT Session</MenuItem>
                    <MenuItem value="Pre Sales">Pre Sales</MenuItem>
                    <MenuItem value="Membership Renewal">Membership Renewal</MenuItem>
                  </Select>
                </FormControl>
                <Button
                  variant="outlined"
                  startIcon={<CalendarTodayIcon />}
                  onClick={() => setOpenDatePicker(true)}
                >
                  {date ? date.format('DD/MM/YYYY hh:mm A') : 'Select Date'}
                </Button>
                <Dialog open={openDatePicker} onClose={() => setOpenDatePicker(false)}>
                  <StaticDateTimePicker
                    value={date}
                    onChange={(newDate) => setDate(newDate)}
                    onAccept={() => setOpenDatePicker(false)}
                    ampm
                    slotProps={{
                      actionBar: {
                        actions: ['clear', 'accept'],
                      },
                    }}
                  />
                  <Box>
                    <Button onClick={() => setDate(null)}>Clear</Button>
                  </Box>
                </Dialog>
                <FormControl variant="outlined" className="rem-filter-select">
                  <Select
                    value={reminderType}
                    onChange={(e) => setReminderType(e.target.value)}
                    startAdornment={
                      <InputAdornment position="start">
                        <SwapVertIcon />
                      </InputAdornment>
                    }
                  >
                    <MenuItem value="all">Reminder Type</MenuItem>
                    <MenuItem value="Escalation">Escalation</MenuItem>
                    <MenuItem value="Informational">Informational</MenuItem>
                    <MenuItem value="Action-Oriented">Action-Oriented</MenuItem>
                  </Select>
                </FormControl>
                <FormControl variant="outlined" className="rem-filter-select">
                  <Select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    startAdornment={
                      <InputAdornment position="start">
                        <SyncIcon />
                      </InputAdornment>
                    }
                  >
                    <MenuItem value="all">Status</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="expired">Expired</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>

            <TableContainer className="rem-table-scroll-container">
              <Table>
                <TableHead className="rem-table-head">
                  <TableRow>
                    <TableCell className="rem-table-cell">S.No</TableCell>
                    <TableCell className="rem-table-cell">Reminder Name</TableCell>
                    <TableCell className="rem-table-cell">Service</TableCell>
                    <TableCell className="rem-table-cell">Target Audience</TableCell>
                    <TableCell className="rem-table-cell">Reminder Type</TableCell>
                    <TableCell className="rem-table-cell">Mode</TableCell>
                    <TableCell className="rem-table-cell">Trigger Date</TableCell>
                    <TableCell className="rem-table-cell">Expiry Date</TableCell>
                    <TableCell className="rem-table-cell">Status</TableCell>
                    <TableCell className="rem-table-cell">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reminders.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="rem-table-cell">{row.id}</TableCell>
                      <TableCell className="rem-table-cell">{row.name}</TableCell>
                      <TableCell className="rem-table-cell">{row.service}</TableCell>
                      <TableCell className="rem-table-cell">{row.audience}</TableCell>
                      <TableCell className="rem-table-cell">{row.type}</TableCell>
                      <TableCell className="rem-table-cell">{row.mode}</TableCell>
                      <TableCell className="rem-table-cell">{row.triggerDate}</TableCell>
                      <TableCell className="rem-table-cell">{row.expiryDate}</TableCell>
                      <TableCell className="rem-table-cell">
                        <StatusDisplay status={row.status} />
                      </TableCell>
                      <TableCell className="rem-table-cell rem-action-cell">
                        <Box className="rem-action-icon-container">
                          <IconButton size="small" onClick={() => handleEditClick(row)}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDeleteClick(row)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Box>

      <EditReminderModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        reminder={selectedReminder}
        onSave={handleSaveReminder}
      />
      <DeleteConfirmationModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </LocalizationProvider>
  );
};

export default RemainderComponent;