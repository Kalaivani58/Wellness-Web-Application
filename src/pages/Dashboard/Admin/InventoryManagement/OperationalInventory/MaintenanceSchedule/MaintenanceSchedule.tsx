import React, { useState } from 'react';
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  TextField,
  InputAdornment,
  Button,
} from '@mui/material';
import { FilterList, AccessTime } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import searchGif from "../../../../../../assets/media/gif/search.gif";
import dayjs, { Dayjs } from 'dayjs';
import './MaintenanceSchedule.scss';


const scheduleData = [
  {
    sNo: 1,
    equipment: 'Treadmill Pro',
    issue: 'Belt Slip Detected',
    status: 'Scheduled',
    lastMaintenance: '15/06/2025',
    nextDue: '15/08/2025',
    priority: 'High',
  },
  {
    sNo: 2,
    equipment: 'Leg Press',
    issue: 'Resistance Uneven',
    status: 'Reported',
    lastMaintenance: '15/06/2025',
    nextDue: '15/08/2025',
    priority: 'Medium',
  },
  {
    sNo: 3,
    equipment: 'Rowing Machine',
    issue: 'Handle Loose',
    status: 'Completed',
    lastMaintenance: '15/06/2025',
    nextDue: '15/08/2025',
    priority: 'Low',
  },
];


const PriorityIndicator = ({ priority }: { priority: string }) => {
  const priorityClass = priority.toLowerCase();
  return (
    <Box className={`priority-indicator ${priorityClass}`}>
      <span className="priority-dot" />
      {priority}
    </Box>
  );
};

const MaintenanceSchedule: React.FC = () => {
 const [selectedDateTime, setSelectedDateTime] = useState<Dayjs | null>(dayjs());

  return (
    <Card className="schedule-card">
      <Box className="schedule-header">
        <TextField
          variant="outlined"
          size="small"
          placeholder="Search"
          className="search-field"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <img src={searchGif} alt="search" className="search-icon-label2" />
              </InputAdornment>
            ),
          }}
        />
        <Box className="filter-buttons">
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            className="filter-button"
          >
            Priority
          </Button>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
              value={selectedDateTime}
              onChange={(newDate) => setSelectedDateTime(newDate)}

              inputFormat="DD/MM/YYYY "
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  className="date-select"

                  placeholder="Select Date & Time"
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <AccessTime fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: params.InputProps?.endAdornment,
                  }}
                />
              )}
            />
          </LocalizationProvider>
        </Box>
      </Box>
      <TableContainer component={Paper} className="schedule-table-container">
        <Table aria-label="maintenance schedule table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Equipment</TableCell>
              <TableCell>Issue</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Last Maintenance</TableCell>
              <TableCell>Next Due</TableCell>
              <TableCell>Priority</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {scheduleData.map((row) => (
              <TableRow key={row.sNo}>
                <TableCell>{row.sNo}</TableCell>
                <TableCell>{row.equipment}</TableCell>
                <TableCell>{row.issue}</TableCell>
                <TableCell>{row.status}</TableCell>
                <TableCell>{row.lastMaintenance}</TableCell>
                <TableCell>{row.nextDue}</TableCell>
                <TableCell>
                  <PriorityIndicator priority={row.priority} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
};

export default MaintenanceSchedule;