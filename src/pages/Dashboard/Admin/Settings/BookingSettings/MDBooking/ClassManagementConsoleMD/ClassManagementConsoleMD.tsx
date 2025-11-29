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
  Box,
  TextField,
  Select,
  MenuItem,
  InputAdornment,
} from '@mui/material';
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Dayjs } from "dayjs";
import searchGif from "../../../../../../../assets/media/gif/search.gif";
import shaker from "../../../../../../../../src/assets/media/images/shaker.png";
import voucher from "../../../../../../../../src/assets/media/images/voucher.jpeg";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";
import ClassBuilderMD from '../ClassBuilderMD/ClassBuilderMD';
import './ClassManagementConsoleMD.scss';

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

const ClassManagementConsoleMD: React.FC = () => {
  const [classes, setClasses] = useState<ClassItem[]>(initialClassData);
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

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity={alertSeverity} isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
      
      <Box sx={{ mb: 3 }}>
        <ClassBuilderMD onClassCreate={handleCreateNewClass} />
      </Box>

      <Card className="MDclass-management-card">
        <Typography variant="h6" component="h2" className="MDconsole-title">MD Class Management Console</Typography>

        <Box className="MDconsole-filters">
          <TextField className="MDconsole" variant="outlined" size="small" placeholder="Search" InputProps={{ startAdornment: <InputAdornment position="start"><img src={searchGif} alt="Search" style={{ width: 20, height: 20 }} /></InputAdornment> }} />
          <Box className="MDright-filters">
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

        <TableContainer component={Paper} className="MDconsole-table-container">
          <Table>
            <TableHead><TableRow className="MDconsole-table-header">
              {/* Replaced Description with Class Name as requested */}
              <TableCell>Class Name</TableCell>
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
            </TableRow></TableHead>
            <TableBody>
              {classes.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell style={{ whiteSpace: 'nowrap', width: '6rem' }}>{row.dateTime}</TableCell>
                  <TableCell>{row.trainer}</TableCell>
                  <TableCell>{row.eligibility}</TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>{row.maxCapacity}</TableCell>
                  <TableCell>{row.duration}</TableCell>
                  <TableCell>{row.mode}</TableCell>
                  <TableCell>{row.price ? `₹${row.price}` : '---'}</TableCell>
                  <TableCell><img src={typeof row.image === 'string' ? row.image : URL.createObjectURL(row.image)} alt={row.name} className="MDclass-table-image" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </LocalizationProvider>
  );
};

export default ClassManagementConsoleMD;