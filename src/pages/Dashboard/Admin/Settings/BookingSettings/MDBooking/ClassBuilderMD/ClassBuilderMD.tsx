import React, { useState } from 'react';
import {
  Card,
  Box,
  Typography,
  TextField,
  MenuItem,
  Button,
  InputAdornment,
} from '@mui/material';
import { LocalizationProvider, DateTimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import './ClassBuilderMD.scss';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined'; // Added import

interface ClassBuilderMDProps {
  onClassCreate: (newClass: any) => void;
}

const ClassBuilderMD: React.FC<ClassBuilderMDProps> = ({ onClassCreate }) => {
  const [className, setClassName] = useState('');
  const [duration, setDuration] = useState('');
  const [mode, setMode] = useState('');
  const [trainer, setTrainer] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [fileName, setFileName] = useState('Image/Video');
  const [fileError, setFileError] = useState('');
  const [dateTime, setDateTime] = useState<Dayjs | null>(null);
  const [description, setDescription] = useState('');
  const [maxCapacity, setMaxCapacity] = useState('');
  const [location, setLocation] = useState('');
  const [fileObj, setFileObj] = useState<File | string>('');
  const [price, setPrice] = useState('');

  const handleClassNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setClassName(event.target.value);
  };

  const handleDurationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDuration(event.target.value);
  };

  const handleModeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMode(event.target.value);
  };

  const handleTrainerChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTrainer(event.target.value);
  };

  const handleLocationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocation(event.target.value);
  };

  const handleEligibilityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEligibility(event.target.value);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        setFileName(file.name);
        setFileObj(file);
        setFileError('');
      } else {
        setFileName('Image/Video');
        setFileError('Error: Only image and video files are supported.');
      }
    }
  };

  const handleCreateClick = () => {
    const newClassData = {
      name: className,
      description: description,
      dateTime: dateTime ? dateTime.format('DD/MM/YYYY hh:mm A') : '',
      trainer: trainer,
      eligibility: eligibility,
      location: location,
      maxCapacity: Number(maxCapacity),
      duration: duration,
      mode: mode,
      price: price ? Number(price) : 0,
      image: fileObj || ''
    };

    onClassCreate(newClassData);

    setClassName('');
    setDuration('');
    setMode('');
    setTrainer('');
    setEligibility('');
    setFileName('Image/Video');
    setFileError('');
    setDateTime(null);
    setDescription('');
    setMaxCapacity('');
    setLocation('');
    setFileObj('');
    setPrice('');
  };

  const commonMenuProps = {
    disableScrollLock: true,
    anchorOrigin: {
      vertical: 'bottom' as const,
      horizontal: 'left' as const,
    },
    transformOrigin: {
      vertical: 'top' as const,
      horizontal: 'left' as const,
    },
    PaperProps: {
        style: {
            marginTop: '8px',
        }
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Card className="MDclass-builder-card">
        <Typography variant="h5" component="h2" className="MDbuilder-title">
          Class Builder
        </Typography>

        <Box className="MDinputs-grid">
          <TextField
            select
            label="Class Category"
            variant="outlined"
            value={className}
            onChange={handleClassNameChange}
            fullWidth
            className="MDgreen-dropdown"
            InputLabelProps={{ className: 'MDgreen-label' }}
            SelectProps={{ MenuProps: commonMenuProps }}
          >
            <MenuItem value="Yoga">Yoga</MenuItem>
            <MenuItem value="HIIT Express">HIIT Express</MenuItem>
            <MenuItem value="Zumba">Zumba</MenuItem>
          </TextField>

          <TextField
            select
            label="Duration"
            variant="outlined"
            value={duration}
            onChange={handleDurationChange}
            fullWidth
            className="MDgreen-dropdown"
            InputLabelProps={{ className: 'MDgreen-label' }}
            SelectProps={{ MenuProps: commonMenuProps }}
          >
            <MenuItem value="30 Min">30 Min</MenuItem>
            <MenuItem value="60 Min">60 Min</MenuItem>
          </TextField>

          <TextField
            select
            label="Select Mode"
            variant="outlined"
            value={mode}
            onChange={handleModeChange}
            fullWidth
            className="MDgreen-dropdown"
            InputLabelProps={{ className: 'MDgreen-label' }}
            SelectProps={{ MenuProps: commonMenuProps }}
          >
            <MenuItem value="Online">Online</MenuItem>
            <MenuItem value="Offline">Offline</MenuItem>
          </TextField>

          <TextField
            label="Class Name"
            variant="outlined"
            fullWidth
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <DateTimePicker
            label="Set Date & Time"
            value={dateTime}
            onChange={(newValue) => setDateTime(newValue)}
            renderInput={(params) => <TextField {...params} fullWidth variant="outlined" />}
          />

          <TextField
            label="Max Capacity"
            variant="outlined"
            type="number"
            fullWidth
            value={maxCapacity}
            onChange={(e) => setMaxCapacity(e.target.value)}
          />

          <TextField
            select
            label="Select Trainer"
            variant="outlined"
            value={trainer}
            onChange={handleTrainerChange}
            fullWidth
            className="MDgreen-dropdown"
            InputLabelProps={{ className: 'MDgreen-label' }}
            SelectProps={{ MenuProps: commonMenuProps }}
          >
            <MenuItem value="Trainer 1">Trainer 1</MenuItem>
            <MenuItem value="Trainer 2">Trainer 2</MenuItem>
          </TextField>

          <TextField
            select
            label="Location"
            variant="outlined"
            fullWidth
            value={location}
            onChange={handleLocationChange}
            className="MDgreen-dropdown"
            InputLabelProps={{ className: 'MDgreen-label' }}
            SelectProps={{ MenuProps: commonMenuProps }}
          >
            <MenuItem value="Hall 1">Hall 1</MenuItem>
            <MenuItem value="Hall 2">Hall 2</MenuItem>
            <MenuItem value="Hall 3">Hall 3</MenuItem>
            <MenuItem value="Hall 4">Hall 4</MenuItem>
          </TextField>

          <Box className="MDfile-input-box">
            <TextField
              fullWidth
              variant="outlined"
              value={fileName === 'Image/Video' ? '' : fileName}
              placeholder="Image/Video"
              InputProps={{
                readOnly: true,
                endAdornment: (
                  <InputAdornment position="end">
                    <Button component="label" className="MDfile-choose-btn">
                      <CloudUploadOutlinedIcon />
                      <input type="file" hidden accept="image/*,video/*" onChange={handleFileChange} />
                    </Button>
                  </InputAdornment>
                ),
              }}
            />
            {fileError && <Typography className="MDfile-error">{fileError}</Typography>}
          </Box>

          <TextField
            label="Price Per Session (₹)"
            variant="outlined"
            type="number"
            fullWidth
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

          <TextField
             select
             label="Member Eligibility"
             variant="outlined"
             value={eligibility}
             onChange={handleEligibilityChange}
             fullWidth
             className="MDgreen-dropdown"
             InputLabelProps={{ className: 'MDgreen-label' }}
             SelectProps={{ MenuProps: commonMenuProps }}
          >
             <MenuItem value="All Members">All Members</MenuItem>
             <MenuItem value="Membership">Membership</MenuItem>
             <MenuItem value="PT Members">PT Members</MenuItem>
             <MenuItem value="Renewed Members">Renewed Members</MenuItem>
          </TextField>

        </Box>

        <Box className="MDfooter-actions">
          <Button variant="contained" className="MDsubmit-button" onClick={handleCreateClick}>
            Create
          </Button>
        </Box>
      </Card>
    </LocalizationProvider>
  );
};

export default ClassBuilderMD;