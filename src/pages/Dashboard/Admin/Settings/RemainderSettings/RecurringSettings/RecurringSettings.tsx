import React, { useState } from 'react';
import {
  Card,
  Typography,
  Box,
  Select,
  MenuItem,
  Switch,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Button,
  FormControl,
  Dialog,
  SelectChangeEvent,
} from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { Dayjs } from 'dayjs';
import './RecurringSettings.scss';

const serviceTypes = [
  'PT Session',
  'Pre Sales',
  'Membership Renewal',
  'Feedback',
  'Survey',
  'Classes',
  'Referral',
  'PT Renewal',
];

const RecurringSettings = () => {
  const [enableRecurring, setEnableRecurring] = useState(true);
  const [endCondition, setEndCondition] = useState('noEnd');
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);

  const [serviceType, setServiceType] = useState('all');
  const [repeatInterval, setRepeatInterval] = useState('every_renewal');

  const handleEndConditionChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setEndCondition((event.target as HTMLInputElement).value);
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
    <Box className="recurring-settings-container-md">
      <Card className="recurring-settings-card">
        <Box className="recurring-header">
          <Typography variant="h6">Recurring Settings</Typography>
          <FormControl size="small">
  
            <Select
              value={serviceType}
              onChange={(e: SelectChangeEvent) => setServiceType(e.target.value)}
              className="header-select"
            >
              <MenuItem value="all">Service Type</MenuItem>
              {serviceTypes.map((service) => (
                <MenuItem key={service} value={service}>
                  {service}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box className="settings-content">
          <Box className="settings-row">
            <Typography>Enable Recurring Reminder</Typography>
            <Switch
              checked={enableRecurring}
              onChange={(e) => setEnableRecurring(e.target.checked)}
              color="primary"
            />
          </Box>

          <Box className="settings-row">
            <Typography>Repeat Interval</Typography>
            <FormControl size="small" variant="outlined">
              <Select
                value={repeatInterval}
                onChange={(e: SelectChangeEvent) => setRepeatInterval(e.target.value)}
                className="interval-select"
              >
                <MenuItem value="every_renewal">Every Renewal</MenuItem>
                <MenuItem value="daily">Daily</MenuItem>
                <MenuItem value="weekly">Weekly</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="onEveryEvent">On Every Event</MenuItem>

              </Select>
            </FormControl>
          </Box>
          <Box className="settings-row end-condition-row">
            <Typography>End Condition</Typography>
            <RadioGroup
              value={endCondition}
              onChange={handleEndConditionChange}
              className="end-condition-group"
            >
              <FormControlLabel
                value="noEnd"
                control={<Radio />}
                label="No End"
              />
              <Box className="end-condition-option">
                <FormControlLabel
                  value="endAfter"
                  control={<Radio />}
                  label="End After"
                />
                <TextField
                  size="small"
                  type="number"
                  defaultValue={5}
                  className="occurrences-input"
                  disabled={endCondition !== 'endAfter'}
                />
                <Typography className="occurrences-text">
                  occurrences
                </Typography>
              </Box>
              <Box className="end-condition-option">
                <FormControlLabel
                  value="endOn"
                  control={<Radio />}
                  label="End On"
                />
                <Button
                  variant="outlined"
                  className="set-date-btn"
                  startIcon={<CalendarTodayIcon />}
                  disabled={endCondition !== 'endOn'}
                  onClick={() => setOpenDatePicker(true)}
                >
                  {selectedDate
                    ? selectedDate.format('DD/MM/YYYY hh:mm A')
                    : 'Set Date/Time'}
                </Button>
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
                    <Box >
                      <Button onClick={handleClearDate}>Clear</Button>
                    </Box>
                  </LocalizationProvider>
                </Dialog>
              </Box>
            </RadioGroup>
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default RecurringSettings;