import React, { useState } from 'react';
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
  Box,
  TablePagination,
  Typography,
} from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import {
  Tune as TuneIcon,
  SwapVert as SwapVertIcon,
  Sync as SyncIcon,
} from '@mui/icons-material';
import { Dayjs } from 'dayjs';
import searchGif from "../../../../../../assets/media/gif/search.gif";
import './RemainderComponent.scss';

interface RemainderComponentProps {
  branchId: number;
}

interface Reminder {
  id: number;
  name: string;
  service: string;
  audience: string;
  type: string;
  mode: string;
  triggerDate: string;
  noOfMembers: number;
}

const remindersData: Reminder[] = [
  { id: 1, name: 'Membership Renewal Due in 7 Days', service: 'Membership', audience: 'Upgrade offers', type: 'Action-Oriented', mode: 'In App, Email', triggerDate: '15/06/2025 10:30', noOfMembers: 100 },
  { id: 2, name: 'PT Session Tomorrow', service: 'PT Session', audience: 'PT Members', type: 'Informational', mode: 'In App', triggerDate: '15/06/2025 10:30', noOfMembers: 200 },
  { id: 3, name: 'Inventory Audit Pending', service: 'Inventory', audience: 'Operational', type: 'Escalation', mode: 'Email', triggerDate: '15/06/2025 10:30', noOfMembers: 500 },
];

const RemainderComponent: React.FC<RemainderComponentProps> = () => {
  const [reminders] = useState<Reminder[]>(remindersData);
  const [serviceType, setServiceType] = useState('all');
  const [date, setDate] = useState<Dayjs | null>(null);
  const [reminderType, setReminderType] = useState('all');
  const [status, setStatus] = useState('all');

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box className="rem-remainder-page-container">
        <Card className="rem-remainder-table-card">
          <CardContent>
            <Box className="rem-remainder-header">
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search"
                className="rem-search-input"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <img src={searchGif} alt="search" className="rem-search-icon-remainder" />
                    </InputAdornment>
                  ),
                }}
              />
              <Box className="rem-filters-container">
                <FormControl size="small" className="rem-filter-select">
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
                <DateTimePicker
                  value={date}
                  onChange={(newDate) => setDate(newDate)}
                  renderInput={(params) => <TextField {...params} size="small" label="Select Date" />}
                />
                <FormControl size="small" className="rem-filter-select">
                  <Select
                    value={reminderType}
                    onChange={(e) => setReminderType(e.target.value)}
                    startAdornment={
                      <InputAdornment position="start">
                        <SwapVertIcon />
                      </InputAdornment>
                    }
                  >
                    <MenuItem value="all">Remainder Type</MenuItem>
                    <MenuItem value="Escalation">Escalation</MenuItem>
                    <MenuItem value="Informational">Informational</MenuItem>
                    <MenuItem value="Action-Oriented">Action-Oriented</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small" className="rem-filter-select">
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
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Expired">Expired</MenuItem>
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
                    <TableCell className="rem-table-cell">Remainder Type</TableCell>
                    <TableCell className="rem-table-cell">Mode</TableCell>
                    <TableCell className="rem-table-cell">Trigger Date</TableCell>
                    <TableCell className="rem-table-cell">No of Members</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reminders
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((row, index) => (
                    <TableRow key={row.id}>
                      <TableCell className="rem-table-cell">{page * rowsPerPage + index + 1}</TableCell>
                      <TableCell className="rem-table-cell">{row.name}</TableCell>
                      <TableCell className="rem-table-cell">{row.service}</TableCell>
                      <TableCell className="rem-table-cell">{row.audience}</TableCell>
                      <TableCell className="rem-table-cell">{row.type}</TableCell>
                      <TableCell className="rem-table-cell">{row.mode}</TableCell>
                      <TableCell className="rem-table-cell">
                        <Box className="rem-date-wrapper">
                          <Typography className="rem-date-text">{row.triggerDate.split(' ')[0]}</Typography>
                          <Typography className="rem-time-text">{row.triggerDate.split(' ')[1]}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell className="rem-table-cell">{row.noOfMembers}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10]}
              component="div"
              count={reminders.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </CardContent>
        </Card>
      </Box>
    </LocalizationProvider>
  );
};

export default RemainderComponent;