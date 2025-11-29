import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  TextField,
  Typography,
  Select,
  MenuItem,
  FormControl,
  Button,
  Checkbox,
  FormGroup,
  FormControlLabel,
  Popover,
  Tooltip,
  InputLabel,
} from '@mui/material';
import { LocalizationProvider, StaticDateTimePicker, PickersDay } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import './SessionSettingsBuilder.scss';
import SessionScheduleEvent from '../SessionScheduleEvent/SessionScheduleEvent';

dayjs.extend(isBetween);

const SessionSettingsBuilder = () => {
  const [sessionName, setSessionName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [estimatedAttendance, setEstimatedAttendance] = useState('');
  const [expectedBudget, setExpectedBudget] = useState('');
  const [isPayable, setIsPayable] = useState<boolean>(true);
  const [price, setPrice] = useState('');
  const [mediaFileName, setMediaFileName] = useState('Media Upload');
  const [mediaFileBase64, setMediaFileBase64] = useState<string | null>(null);

  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  
  const [startDatePickerAnchor, setStartDatePickerAnchor] = useState<null | HTMLElement>(null);
  const [endDatePickerAnchor, setEndDatePickerAnchor] = useState<null | HTMLElement>(null);
  
  const [mdBufferDays, setMdBufferDays] = useState<number>(1);

  useEffect(() => {
    const handleBufferDaysChange = (event: CustomEvent) => {
      const newBufferDays = parseInt(event.detail) || 1;
      setMdBufferDays(newBufferDays);
    };
    const savedBufferDays = localStorage.getItem('mdBufferDays');
    if (savedBufferDays) setMdBufferDays(parseInt(savedBufferDays) || 1);
    
    window.addEventListener('bufferDaysChanged', handleBufferDaysChange as EventListener);
    return () => window.removeEventListener('bufferDaysChanged', handleBufferDaysChange as EventListener);
  }, []);

  const { minSelectableDate, bufferStartDate, bufferEndDate } = useMemo(() => {
    const today = dayjs().startOf('day');
    return {
      minSelectableDate: today.add(mdBufferDays, 'day'),
      bufferStartDate: today,
      bufferEndDate: today.add(mdBufferDays - 1, 'day'),
    };
  }, [mdBufferDays]);

  const shouldDisableDate = (date: Dayjs) => date.isBetween(bufferStartDate, bufferEndDate, null, '[]');

  const renderDay = (date: Dayjs, _selectedDates: Array<Dayjs | null>, pickersDayProps: any) => {
    if (shouldDisableDate(date)) {
      return (
        <Tooltip title="Not available – falls within MD-defined restriction" arrow>
          <span><PickersDay {...pickersDayProps} /></span>
        </Tooltip>
      );
    }
    return <PickersDay {...pickersDayProps} />;
  };

  const handleStartDateClick = (event: React.MouseEvent<HTMLElement>) => setStartDatePickerAnchor(event.currentTarget);
  const handleEndDateClick = (event: React.MouseEvent<HTMLElement>) => setEndDatePickerAnchor(event.currentTarget);
  
  const handleCloseStartDatePicker = () => setStartDatePickerAnchor(null);
  const handleCloseEndDatePicker = () => setEndDatePickerAnchor(null);

  const handleMediaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setMediaFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaFileBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendForApproval = (e: React.FormEvent) => {
    e.preventDefault();

    const newSession = {
      id: Date.now(),
      startDate: startDate || dayjs(),
      endDate: endDate || dayjs(),
      sessionName: sessionName || "Untitled Session",
      location: location || "TBD",
      targetAudience: targetAudience || "All",
      estimatedAttendance: Number(estimatedAttendance) || 0,
      expectedBudget: Number(expectedBudget) || 0,
      price: isPayable ? Number(price) : 0,
      payable: isPayable ? "Yes" : "No",
      status: "Pending",
      mediaFile: mediaFileBase64
    };

    const existingSessions = JSON.parse(localStorage.getItem('scheduledSessions') || '[]');
    const updatedSessions = [...existingSessions, newSession];
    localStorage.setItem('scheduledSessions', JSON.stringify(updatedSessions));

    window.dispatchEvent(new Event('sessionListUpdated'));
    
    setSessionName('');
    setDescription('');
    setLocation('');
    setTargetAudience('');
    setEstimatedAttendance('');
    setExpectedBudget('');
    setPrice('');
    setIsPayable(true);
    setStartDate(null);
    setEndDate(null);
    setMediaFileName('Media Upload');
    setMediaFileBase64(null);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box className="session-builder-container">
        <Typography variant="h5" className="builder-title">Session Settings Builder</Typography>
        <form onSubmit={handleSendForApproval}>
          <Box className="form-layout-container">
            <Box className="form-column">
              <Button onClick={handleStartDateClick} className="date-picker-button">
                <Typography component="span" className="date-picker-label">Start Date</Typography>
                <Box className="date-value-container">
                  <span>{startDate ? startDate.format('DD/MM/YYYY hh:mm A') : 'Set Date/Time'}</span>
                  <CalendarTodayIcon />
                </Box>
              </Button>
              <Popover 
                open={Boolean(startDatePickerAnchor)} 
                anchorEl={startDatePickerAnchor} 
                onClose={handleCloseStartDatePicker} 
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              >
                <StaticDateTimePicker 
                  value={startDate} 
                  onChange={(newValue) => setStartDate(newValue)} 
                  onAccept={handleCloseStartDatePicker}
                  minDate={minSelectableDate} 
                  shouldDisableDate={shouldDisableDate} 
                  renderDay={renderDay} 
                  renderInput={(params) => <TextField {...params} />} 
                />
              </Popover>

              <Button onClick={handleEndDateClick} className="date-picker-button" disabled={!startDate}>
                <Typography component="span" className="date-picker-label">End Date</Typography>
                <Box className="date-value-container">
                  <span>{endDate ? endDate.format('DD/MM/YYYY hh:mm A') : 'Set Date/Time'}</span>
                  <CalendarTodayIcon />
                </Box>
              </Button>
              <Popover 
                open={Boolean(endDatePickerAnchor)} 
                anchorEl={endDatePickerAnchor} 
                onClose={handleCloseEndDatePicker} 
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              >
                <StaticDateTimePicker 
                  value={endDate} 
                  onChange={(newValue) => setEndDate(newValue)} 
                  onAccept={handleCloseEndDatePicker}
                  minDate={startDate || minSelectableDate} 
                  shouldDisableDate={shouldDisableDate} 
                  renderDay={renderDay} 
                  renderInput={(params) => <TextField {...params} />} 
                />
              </Popover>

              <TextField label="Session Name" value={sessionName} onChange={(e) => setSessionName(e.target.value)} fullWidth />
              <TextField label="Session Description" multiline value={description} onChange={(e) => setDescription(e.target.value)} fullWidth />
              
              <Button component="label" className="media-upload-container">
                <Typography component="span" className="media-upload-label" noWrap>{mediaFileName}</Typography>
                <Box className="upload-button-inner">
                  <FileUploadIcon />
                </Box>
                <input type="file" hidden accept="image/*" onChange={handleMediaChange} />
              </Button>
            </Box>

            <Box className="form-column">
              <FormControl fullWidth sx={{ mb: 2 }} className="green-select">
                <InputLabel id="location-label">Location</InputLabel>
                <Select labelId="location-label" value={location} label="Location" onChange={(e) => setLocation(e.target.value)}>
                  <MenuItem value="RB Ground">RB Ground</MenuItem>
                  <MenuItem value="Slam Hall">Slam Hall</MenuItem>
                  <MenuItem value="Auditorium">Auditorium</MenuItem>
                  <MenuItem value="Conference Room">Conference Room</MenuItem>
                </Select>
              </FormControl>

              <TextField label="Estimated Attendance" type="number" fullWidth value={estimatedAttendance} onChange={(e) => setEstimatedAttendance(e.target.value)} sx={{ mb: 2 }} />
              <TextField label="Expected Budget (₹)" type="number" fullWidth value={expectedBudget} onChange={(e) => setExpectedBudget(e.target.value)} sx={{ mb: 2 }} />

              <FormControl fullWidth className="green-select">
                <InputLabel id="audience-label">Target Audience</InputLabel>
                <Select labelId="audience-label" value={targetAudience} label="Target Audience" onChange={(e) => setTargetAudience(e.target.value)}>
                  <MenuItem value="Students">Students</MenuItem>
                  <MenuItem value="Faculty">Faculty</MenuItem>
                  <MenuItem value="Staff">Staff</MenuItem>
                  <MenuItem value="All">All</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box className="form-column">
              <FormControl fullWidth className="payable-selector">
                <InputLabel id="payment-type-label">Payment Type</InputLabel>
                <Select
                  labelId="payment-type-label"
                  label="Payment Type"
                  value={isPayable ? 'payable' : 'non-payable'}
                  onChange={(e) => setIsPayable(e.target.value === 'payable')}
                >
                  <MenuItem value="payable">Payable</MenuItem>
                  <MenuItem value="non-payable">Non-Payable</MenuItem>
                </Select>
              </FormControl>
              
              {isPayable && (
                <Box className="payable-config-box">
                  <TextField 
                    label="Session Cost per head (₹)" 
                    type="number" 
                    fullWidth 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                  <FormGroup>
                    <FormControlLabel control={<Checkbox defaultChecked />} label="Wallet" />
                    <FormControlLabel control={<Checkbox defaultChecked />} label="UPI / Card (Direct Payment)" />
                    <FormControlLabel control={<Checkbox defaultChecked />} label="Coupon Redemption" />
                  </FormGroup>
                </Box>
              )}
            </Box>
          </Box>
          <Box className="submit-action-container">
            <Button type="submit" variant="contained" className="submit-button" endIcon={<ArrowForwardIosIcon />}>
              Send for Approval
            </Button>
          </Box>
        </form>
       <SessionScheduleEvent/>
      </Box>
    </LocalizationProvider>
  );
};

export default SessionSettingsBuilder;