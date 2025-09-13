import React, { useState } from 'react';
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
  Dialog,
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import { Dayjs } from 'dayjs';
import searchGif from '../../../../../../assets/media/gif/search.gif';
import './ReminderConsole.scss';

const reminderCardsData = [
  {
    name: 'Remainder Name-1',
    createdOn: '23-06-25 / 9:00 AM',
    type: 'Action-Oriented',
    activePeriod: '24-06-25 to 30-06-25',
    status: 'Active',
    audience: 'All',
    count: 100,
  },
  {
    name: 'Remainder Name-2',
    createdOn: '23-06-25 / 9:00 AM',
    type: 'Informational',
    activePeriod: '24-06-25 to 30-06-25',
    status: 'Active',
    audience: 'All',
    count: 100,
  },
  {
    name: 'Remainder Name-3',
    createdOn: '23-06-25 / 9:00 AM',
    type: 'Action-Oriented',
    activePeriod: '24-06-25 to 30-06-25',
    status: 'Active',
    audience: 'All',
    count: 100,
  },
  {
    name: 'Remainder Name-4',
    createdOn: '23-06-25 / 9:00 AM',
    type: 'Escalation',
    activePeriod: '24-06-25 to 30-06-25',
    status: 'Active',
    audience: 'All',
    count: 100,
  },
  {
    name: 'Remainder Name-5',
    createdOn: '23-06-25 / 9:00 AM',
    type: 'Action-Oriented',
    activePeriod: '24-06-25 to 30-06-25',
    status: 'Active',
    audience: 'All',
    count: 100,
  },
];

const ReminderConsole = () => {
 const [service, setService] = React.useState("");

  const [searchTerm, setSearchTerm] = useState('');
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);

  const handleServiceChange = (event: SelectChangeEvent<string>) => {
    setService(event.target.value);
  };

  const handleDateChange = (newDate: Dayjs | null) => {
    setSelectedDate(newDate);
  };

  const handleAcceptPicker = () => {
    setOpenDatePicker(false);
  };

  const handleClearDate = () => {
    setSelectedDate(null);
  };

  return (
    <Box className="reminder-console-page">
      <Box className="reminder-console-container">
        <Box className="header-section">
          <Typography variant="h4" className="page-title">
            Reminder Console
          </Typography>
          <Box className="header-actions">
            <TextField
              placeholder="Search"
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img
                      src={searchGif}
                      alt="search"
                      className="search-icon-remainder-console"
                    />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="outlined"
              className="date-filter-btn"
              startIcon={<CalendarTodayIcon />}
              onClick={() => setOpenDatePicker(true)}
            >
              {selectedDate
                ? selectedDate.format('DD/MM/YYYY hh:mm A')
                : 'Created Date'}
            </Button>
          </Box>
        </Box>


        <FormControl size="small" className="service-type-filter">
          <Select
            displayEmpty
            value={service}
            onChange={handleServiceChange}
            className="service-dropdown"
          >
            <MenuItem value="" disabled>
              Service Types
            </MenuItem>
            <MenuItem value="Pre-Sale">Pre-Sale</MenuItem>
            <MenuItem value="membership">Membership</MenuItem>
            <MenuItem value="Membership">Membership</MenuItem>
            <MenuItem value="PT Renewal">PT Renewal</MenuItem>
            <MenuItem value="classes">Classes</MenuItem>
            <MenuItem value="Engagement Session">Engagement Session</MenuItem>
            <MenuItem value="Feedback">Feedback</MenuItem>
            <MenuItem value="Offers">Offers</MenuItem>
            <MenuItem value="Audit">Audit</MenuItem>
            <MenuItem value="Task Management">Task Management</MenuItem>
          </Select>
        </FormControl>
        <Box className="reminders-grid">
          <Box className="scroll-container">
            {reminderCardsData.map((reminder, index) => (
              <Card key={index} className="reminder-card">
                <Box className="reminder-card-content">
                  <Typography variant="h6" className="reminder-name">
                    {reminder.name}
                  </Typography>
                  <Box className="reminder-details">
                    <DetailItem label="Created On" value={reminder.createdOn} />
                    <DetailItem
                      label="Remainder Type"
                      value={reminder.type}
                    />
                    <DetailItem
                      label="Active Period"
                      value={reminder.activePeriod}
                    />
                    <DetailItem label="Status" value={reminder.status} />
                    <DetailItem label="Audience" value={reminder.audience} />
                    <DetailItem label="Count" value={reminder.count} />
                  </Box>
                </Box>
                <Box className="reminder-card-actions">
                  <Button
                    className="preview-button"
                    variant="outlined"
                    startIcon={<VisibilityOutlinedIcon />}
                  >
                    Preview Remainder
                  </Button>
                  <IconButton className="delete-button" size="small">
                    <DeleteOutlineIcon />
                  </IconButton>
                </Box>
              </Card>
            ))}
          </Box>
        </Box>

  
        <Dialog
          open={openDatePicker}
          onClose={() => setOpenDatePicker(false)}
        >
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <StaticDateTimePicker
              value={selectedDate}
              onChange={handleDateChange}
              onAccept={handleAcceptPicker}
              ampm
              slotProps={{
                actionBar: {
                  actions: ['clear', 'accept'],
                },
              }}
            />
            <Box>
            
              <Button onClick={handleClearDate}>Clear</Button>
            </Box>
          </LocalizationProvider>
        </Dialog>
      </Box>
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