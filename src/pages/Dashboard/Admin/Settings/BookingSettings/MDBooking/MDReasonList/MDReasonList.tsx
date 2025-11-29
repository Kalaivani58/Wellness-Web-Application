import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Box,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import {
  Place as PlaceIcon,
  FilterList as FilterListIcon,
  CheckCircleOutline,
  HighlightOff,
} from '@mui/icons-material';
import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Dayjs } from "dayjs";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";
import searchGif from "../../../../../../../assets/media/gif/search.gif";
import './MDReasonList.scss';

interface ReasonItem {
  id: number;
  sNo: number;
  className: string;
  description: string;
  dateTime: string;
  trainer: string;
  eligibility: string;
  location: string;
  maxCapacity: number;
  duration: string;
  mode: 'Online' | 'Offline';
  price: number;
  reason: string;
}

const initialData: ReasonItem[] = [
  {
    id: 1,
    sNo: 1,
    className: 'HIIT Express',
    description: 'Quick 30-min high-intensity session',
    dateTime: '21/07/2025 07:00 AM',
    trainer: 'Kamal',
    eligibility: 'PT Members',
    location: '2nd Floor',
    maxCapacity: 50,
    duration: '30 minutes',
    mode: 'Online',
    price: 250,
    reason: 'Trainer Unavailable',
  },
  {
    id: 2,
    sNo: 2,
    className: 'HIIT Express',
    description: 'Quick 30-min high-intensity session',
    dateTime: '21/07/2025 07:00 AM',
    trainer: 'Kamal',
    eligibility: 'PT Members',
    location: '2nd Floor',
    maxCapacity: 50,
    duration: '30 minutes',
    mode: 'Online',
    price: 250,
    reason: 'Trainer Unavailable',
  },
];

const MDReasonList: React.FC = () => {
  const [data, setData] = useState<ReasonItem[]>(initialData);
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>("success");

  useEffect(() => {
    const storedData = localStorage.getItem('md_deletion_requests');
    if (storedData) {
        const parsedData = JSON.parse(storedData);
        const combinedData = [...initialData, ...parsedData].map((item, index) => ({
            ...item,
            sNo: index + 1
        }));
        setData(combinedData);
    }
  }, []);

  const showAlert = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const updateStorage = (newData: ReasonItem[]) => {
     const storedRequests = newData.filter(item => item.id > 2);
     localStorage.setItem('md_deletion_requests', JSON.stringify(storedRequests));
  };

  const handleAccept = (id: number) => {
    const updatedData = data.filter(item => item.id !== id).map((item, index) => ({ ...item, sNo: index + 1 }));
    setData(updatedData);
    updateStorage(updatedData);
    showAlert("Request Accepted Successfully", "success");
  };

  const handleReject = (id: number) => {
    const updatedData = data.filter(item => item.id !== id).map((item, index) => ({ ...item, sNo: index + 1 }));
    setData(updatedData);
    updateStorage(updatedData);
    showAlert("Request Rejected", "info");
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity={alertSeverity} isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
      <Card className="MDreason-list-card">
        <Typography variant="h5" component="h2" className="MDreason-list-title">
          Booking Class Cancellation
        </Typography>
        <Box className="MDfilter-bar">
          <TextField
            className="MDsearch-input"
            variant="outlined"
            size="small"
            placeholder="Search"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                   <img src={searchGif} alt="Search" className="MDsearch-gif" />
                </InputAdornment>
              ),
            }}
          />

          <Box className="MDright-filters">
            <DateTimePicker
              label="Select Date"
              value={dateFilter}
              onChange={(newValue) => setDateFilter(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  className="MDdate-picker"
                />
              )}
            />

            <Select
              displayEmpty
              defaultValue=""
              size="small"
              className="MDfilter-select"
              renderValue={(value) => {
                if (value === "") {
                  return (
                    <Box className="MDselect-placeholder">
                      <PlaceIcon className="MDselect-icon" /> Location
                    </Box>
                  );
                }
                return value;
              }}
            >
              <MenuItem value="1st Floor">1st Floor</MenuItem>
              <MenuItem value="2nd Floor">2nd Floor</MenuItem>
            </Select>

            <Select
              displayEmpty
              defaultValue=""
              size="small"
              className="MDfilter-select"
              renderValue={(value) => {
                if (value === "") {
                  return (
                    <Box className="MDselect-placeholder">
                      <FilterListIcon className="MDselect-icon" /> Status
                    </Box>
                  );
                }
                return value;
              }}
            >
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Approved">Approved</MenuItem>
            </Select>
          </Box>
        </Box>

        <TableContainer component={Paper} className="MDtable-container">
          <Table className="MDtable">
            <TableHead>
              <TableRow className="MDtable-header">
                <TableCell>S.No</TableCell>
                <TableCell>Class Name</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Date & Time</TableCell>
                <TableCell>Trainer</TableCell>
                <TableCell>Eligibility</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Max Capacity</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Mode</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Accept/Reject</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((row) => (
                <TableRow key={row.id} className="MDtable-row">
                  <TableCell>{row.sNo}</TableCell>
                  <TableCell>{row.className}</TableCell>
                  <TableCell className="MDdescription-cell">
                    <Typography variant="body2" className="MDdescription-text">
                      {row.description}
                    </Typography>
                  </TableCell>
                  <TableCell className="MDdate-cell">
                    {row.dateTime.replace(' ', '\n')}
                  </TableCell>
                  <TableCell>{row.trainer}</TableCell>
                  <TableCell>{row.eligibility}</TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>{row.maxCapacity}</TableCell>
                  <TableCell>{row.duration}</TableCell>
                  <TableCell>{row.mode}</TableCell>
                  <TableCell>₹{row.price}</TableCell>
                  <TableCell className="MDreason-cell">
                    <Typography variant="body2" className="MDreason-text">
                      {row.reason}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box className="MDaction-container">
                      <IconButton
                        onClick={() => handleAccept(row.id)}
                        className="MDaction-btn accept"
                        size="small"
                      >
                        <CheckCircleOutline fontSize="inherit" />
                      </IconButton>
                      <IconButton
                        onClick={() => handleReject(row.id)}
                        className="MDaction-btn reject"
                        size="small"
                      >
                        <HighlightOff fontSize="inherit" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </LocalizationProvider>
  );
};

export default MDReasonList;