import React, { useState, useMemo } from 'react';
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
  styled,
  Chip,
} from '@mui/material';
import { LocalizationProvider, StaticDatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import MDSessionScheduleEvent from '../MDSessionScheduleEvent/MDSessionScheduleEvent';
import './MDSessionBuilder.scss';


dayjs.extend(isBetween);

const VisuallyHiddenInput = styled('input')({
  display: 'none',
});

const ALLOWED_MEDIA_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

const MDSessionBuilder = () => {
  const [isPayable, setIsPayable] = useState<boolean>(true);
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [startDatePickerAnchor, setStartDatePickerAnchor] = useState<null | HTMLElement>(null);
  const [endDatePickerAnchor, setEndDatePickerAnchor] = useState<null | HTMLElement>(null);
  

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState<string>('');

  // MD can select any date - no buffer restrictions
  const minSelectableDate = useMemo(() => {
    return dayjs().startOf('day'); // Start from today
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const files = event.target.files;
    if (!files) return;

    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    Array.from(files).forEach((file) => {
      if (ALLOWED_MEDIA_TYPES.includes(file.type)) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    });

    if (invalidFiles.length > 0) {
      setUploadError(`Invalid file type(s): ${invalidFiles.join(', ')}. Please upload supported image or video files.`);
    }

    setSelectedFiles((prevFiles) => {
        const newFiles = validFiles.filter(vf => !prevFiles.some(pf => pf.name === vf.name && pf.size === vf.size));
        return [...prevFiles, ...newFiles];
    });
    event.target.value = '';
  };

  const handleRemoveFile = (fileNameToRemove: string) => {
    setSelectedFiles((prevFiles) => prevFiles.filter((file) => file.name !== fileNameToRemove));
  };


  const handleStartDateClick = (event: React.MouseEvent<HTMLElement>) => setStartDatePickerAnchor(event.currentTarget);
  const handleEndDateClick = (event: React.MouseEvent<HTMLElement>) => setEndDatePickerAnchor(event.currentTarget);
  const handleCloseStartDatePicker = () => setStartDatePickerAnchor(null);
  const handleCloseEndDatePicker = () => setEndDatePickerAnchor(null);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box className="md-session-builder-container">
        <Typography variant="h5" component="h2" className="builder-title">
          Session Settings Builder
        </Typography>
        <FormControl onSubmit={(e) => e.preventDefault()}>
          <Box className="form-layout-container">
            <Box className="form-column">
              <Button onClick={handleStartDateClick} className="date-picker-button">
                <Typography component="span" className="date-picker-label">Start Date</Typography>
                <Box className="date-value-container">
                  <span>{startDate ? startDate.format('DD/MM/YYYY') : 'Set Date/Time'}</span>
                  <CalendarTodayIcon />
                </Box>
              </Button>
              <Popover open={Boolean(startDatePickerAnchor)} anchorEl={startDatePickerAnchor} onClose={handleCloseStartDatePicker} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
                <StaticDatePicker
                  value={startDate}
                  onChange={(newValue) => { setStartDate(newValue); handleCloseStartDatePicker(); }}
                  minDate={minSelectableDate}
                />
              </Popover>
              <Button onClick={handleEndDateClick} className="date-picker-button" disabled={!startDate}>
                <Typography component="span" className="date-picker-label">End Date</Typography>
                <Box className="date-value-container">
                    <span>{endDate ? endDate.format('DD/MM/YYYY') : 'Set Date/Time'}</span>
                    <CalendarTodayIcon />
                </Box>
              </Button>
               <Popover open={Boolean(endDatePickerAnchor)} anchorEl={endDatePickerAnchor} onClose={handleCloseEndDatePicker} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
                <StaticDatePicker value={endDate} onChange={(newValue) => { setEndDate(newValue); handleCloseEndDatePicker(); }} minDate={startDate || minSelectableDate} />
              </Popover>
              <TextField label="Session Name"  />
              <TextField label="Session Description"  multiline  />
            </Box>
            <Box className="form-column">
              <TextField label="Location" fullWidth />
              <TextField label="Estimated Attendance" type="number" fullWidth />
              <TextField label="Expected Budget (₹)" type="number" fullWidth />
              <Box className="media-upload-container">
                <Typography variant="body1" className="media-upload-label">
                  Media Upload
                </Typography>
                <Button component="label" variant="outlined" className="upload-button-inner" endIcon={<ArrowUpwardIcon />}>
                  Upload
                  <VisuallyHiddenInput
                    type="file"
                    multiple
                    accept={ALLOWED_MEDIA_TYPES.join(',')}
                    onChange={handleFileChange}
                  />
                </Button>
              </Box>
        
              <Box className="file-display-area">
                {selectedFiles.length > 0 && (
                    <Box className="file-chip-container">
                        {selectedFiles.map((file) => (
                            <Chip
                                key={file.name + file.lastModified}
                                label={file.name}
                                onDelete={() => handleRemoveFile(file.name)}
                                size="small"
                            />
                        ))}
                    </Box>
                )}
                {uploadError && (
                  <Typography color="error" variant="caption" sx={{ mt: 1 }}>
                    {uploadError}
                  </Typography>
                )}
              </Box>
            </Box>
            <Box className="form-column">
              <FormControl fullWidth className="payable-selector">
                <Select value={isPayable ? 'payable' : 'non-payable'} onChange={(e) => setIsPayable(e.target.value === 'payable')}>
                  <MenuItem value="payable">Payable</MenuItem>
                  <MenuItem value="non-payable">Non-Payable</MenuItem>
                </Select>
              </FormControl>
              {isPayable && (
                <Box className="payable-config-box">
                  <TextField label="Session Cost per head (₹)" type="number" fullWidth />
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
        </FormControl>
     <MDSessionScheduleEvent/>
      </Box>
    </LocalizationProvider>
  );
};

export default MDSessionBuilder;