import React, { useState } from 'react';
import {
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  Box,
  Modal,
  Fade,
  Backdrop,
  CardContent,
  TextField,
  Select,
  MenuItem,
  InputAdornment,
} from '@mui/material';
import { HighlightOff, Send as SendIcon } from '@mui/icons-material';
import CloseIcon from '@mui/icons-material/Close';
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Dayjs } from "dayjs";
import searchGif from "../../../../../../../assets/media/gif/search.gif";
import shaker from "../../../../../../../../src/assets/media/images/shaker.png";
import voucher from "../../../../../../../../src/assets/media/images/voucher.jpeg";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";
import ClassBuilder from '../ClassBuilder/ClassBuilder';
import './ClassManagementConsole.scss';

interface ClassItem {
  id: number;
  name: string;
  description: string;
  dateTime: string;
  trainer: string;
  eligibility: string;
  location: string;
  maxCapacity: number;
  duration: string;
  mode: 'Online' | 'Offline' | string;
  price: number | null;
  image: string | File;
}

const initialClassData: ClassItem[] = [
  {
    id: 1,
    name: 'Yoga',
    description: 'A gentle yoga class to start the day',
    dateTime: '21/07/2025 07:00 AM',
    trainer: 'Kamal',
    eligibility: 'All Members',
    location: '1st Floor',
    maxCapacity: 25,
    duration: '60 minutes',
    mode: 'Offline',
    price: null,
    image: shaker
  },
  {
    id: 2,
    name: 'HIIT Express',
    description: 'Quick 30-min high-intensity session',
    dateTime: '21/07/2025 07:00 AM',
    trainer: 'Vimal',
    eligibility: 'PT Members',
    location: '2nd Floor',
    maxCapacity: 50,
    duration: '30 minutes',
    mode: 'Online',
    price: 250,
    image: voucher
  },
];

const ReasonModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSend: (reason: string) => void;
}> = ({ open, onClose, onSend }) => {
  const [reason, setReason] = useState("");

  const handleSend = () => {
    onSend(reason);
    setReason("");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      slots={{ backdrop: Backdrop }}
      slotProps={{ backdrop: { timeout: 500 } }}
    >
      <Fade in={open}>
        <Box className="reason-modal-container">
          <Card className="reason-modal-card">
            <Box className="reason-modal-header">
              <Typography variant="h6" className="reason-modal-title">
                Reason
              </Typography>
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
            <CardContent className="reason-modal-content">
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Enter Reason"
                variant="outlined"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="reason-input"
              />
            </CardContent>
            <Box className="reason-modal-footer">
              <Button
                variant="contained"
                endIcon={<SendIcon />}
                className="send-btn-reason"
                onClick={handleSend}
              >
                Send
              </Button>
            </Box>
          </Card>
        </Box>
      </Fade>
    </Modal>
  );
};

const ClassManagementConsole: React.FC = () => {
  const [classes, setClasses] = useState<ClassItem[]>(initialClassData);
  const [reasonModalOpen, setReasonModalOpen] = useState(false);
  const [classIdToDelete, setClassIdToDelete] = useState<number | null>(null);
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>("success");

  const showAlert = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleCreateNewClass = (newClassData: any) => {
    const newItem: ClassItem = {
      ...newClassData,
      id: Date.now(),
    };
    setClasses([newItem, ...classes]);
    showAlert('Class Created Successfully via Builder!', 'success');
  };

  const handleInitiateDelete = (id: number) => {
    setClassIdToDelete(id);
    setReasonModalOpen(true);
  };

  const handleReasonSend = (reason: string) => {
    if (classIdToDelete !== null) {
      const classToDelete = classes.find(c => c.id === classIdToDelete);
      if(classToDelete) {
         const requestItem = {
            id: Date.now(),
            className: classToDelete.name,
            description: classToDelete.description,
            dateTime: classToDelete.dateTime,
            trainer: classToDelete.trainer,
            eligibility: classToDelete.eligibility,
            location: classToDelete.location,
            maxCapacity: classToDelete.maxCapacity,
            duration: classToDelete.duration,
            mode: classToDelete.mode,
            price: classToDelete.price || 0,
            reason: reason
         };
         
         const existingRequests = JSON.parse(localStorage.getItem('md_deletion_requests') || '[]');
         localStorage.setItem('md_deletion_requests', JSON.stringify([...existingRequests, requestItem]));
      }

      showAlert('Request submitted successfully!', 'success');
      setReasonModalOpen(false);
      setClassIdToDelete(null);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity={alertSeverity} isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
      
      <Box sx={{ mb: 3 }}>
        <ClassBuilder onClassCreate={handleCreateNewClass} />
      </Box>

      <Card className="class-management-card">
        <Typography variant="h6" component="h2" className="console-title">Class Management Console</Typography>

        <Box className="console-filters">
          <TextField className="console" variant="outlined" size="small" placeholder="Search" InputProps={{ startAdornment: <InputAdornment position="start"><img src={searchGif} alt="Search" style={{ width: 20, height: 20 }} /></InputAdornment> }} />
          <Box className="right-filters">
            <DatePicker
              label="Select Date"
              value={dateFilter}
              onChange={(newDate) => setDateFilter(newDate)}
              renderInput={(params) => <TextField {...params} size="small" />}
            />
            <Select size="small" defaultValue="all" variant="outlined">
              <MenuItem value="all">Mode</MenuItem>
              <MenuItem value="Online">Online</MenuItem>
              <MenuItem value="Offline">Offline</MenuItem>
            </Select>
          </Box>
        </Box>

        <TableContainer component={Paper} className="console-table-container">
          <Table>
            <TableHead><TableRow className="console-table-header">
              <TableCell>Class Category</TableCell>
              <TableCell>Class Name</TableCell>
              <TableCell>Date & Time</TableCell>
              <TableCell>Trainer</TableCell>
              <TableCell>Eligibility</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Max Capacity</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Mode</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Image/ Video</TableCell>
              <TableCell>Action</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {classes.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.description}</TableCell>
                  <TableCell style={{ whiteSpace: 'nowrap', width: '6rem' }}>{row.dateTime}</TableCell>
                  <TableCell>{row.trainer}</TableCell>
                  <TableCell>{row.eligibility}</TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>{row.maxCapacity}</TableCell>
                  <TableCell>{row.duration}</TableCell>
                  <TableCell>{row.mode}</TableCell>
                  <TableCell>{row.price ? `₹${row.price}` : '---'}</TableCell>
                  <TableCell><img src={typeof row.image === 'string' ? row.image : URL.createObjectURL(row.image)} alt={row.name} className="class-table-image" /></TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => handleInitiateDelete(row.id)} color="error">
                      <HighlightOff />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <ReasonModal open={reasonModalOpen} onClose={() => setReasonModalOpen(false)} onSend={handleReasonSend} />
    </LocalizationProvider>
  );
};

export default ClassManagementConsole;