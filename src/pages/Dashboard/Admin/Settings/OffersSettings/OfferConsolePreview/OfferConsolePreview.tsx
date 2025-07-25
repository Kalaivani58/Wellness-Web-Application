import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Button,
  IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AccessTimeIcon from '@mui/icons-material/AccessTime'; // Changed from CalendarTodayIcon to AccessTimeIcon
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import { KeyboardArrowDown as KeyboardArrowDownIcon } from '@mui/icons-material';

// Import your SCSS file
import './OfferConsolePreview.scss';

// Interface for Offer Card data
interface OfferCardProps {
  name: string;
  createdOn: string;
  schedule: string;
  activePeriod: string;
  status: string;
  audience: string;
  count: number;
}

// Reusable OfferCard Component
const OfferCard: React.FC<OfferCardProps> = ({
  name,
  createdOn,
  schedule,
  activePeriod,
  status,
  audience,
  count,
}) => {
  return (
    <Card className="offer-card">
      <CardContent className="offer-card-content">
        <Typography variant="h6" className="offer-name">
          {name}
        </Typography>
        <Box className="offer-details">
          <Typography variant="body2" className="detail-item">
            <span className="detail-label">Created On :</span> {createdOn}
          </Typography>
          <Typography variant="body2" className="detail-item">
            <span className="detail-label">Schedule :</span> {schedule}
          </Typography>
          <Typography variant="body2" className="detail-item">
            <span className="detail-label">Active Period :</span> {activePeriod}
          </Typography>
          <Typography variant="body2" className="detail-item">
            <span className="detail-label">Status :</span> {status}
          </Typography>
          <Typography variant="body2" className="detail-item">
            <span className="detail-label">Audience :</span> {audience}
          </Typography>
          <Typography variant="body2" className="detail-item">
            <span className="detail-label">Count :</span> {count}
          </Typography>
        </Box>
      </CardContent>
      <Box className="offer-card-actions">
        <Button variant="outlined" className="preview-button" startIcon={<VisibilityIcon />}>
          Preview Offer
        </Button>
        <IconButton aria-label="delete" className="delete-button">
          <DeleteIcon />
        </IconButton>
      </Box>
    </Card>
  );
};

const OfferConsolePreview: React.FC = () => {
  const [ptSession, setPtSession] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [createdDate, setCreatedDate] = useState('');

  const handlePtSessionChange = (event: { target: { value: string } }) => {
    setPtSession(event.target.value);
  };

  const handleCreatedDateChange = (event: { target: { value: string } }) => {
    setCreatedDate(event.target.value);
  };


  const offersData = [
    {
      name: 'Offer Name-1',
      createdOn: '23-06-25 / 9:00 AM',
      schedule: 'Instant Trigger',
      activePeriod: '24-06-25 to 30-06-25',
      status: 'Active',
      audience: 'All PT Clients',
      count: 100,
    },
    {
      name: 'Offer Name-2',
      createdOn: '23-06-25 / 9:00 AM',
      schedule: '24-06-25 / 9:00 AM',
      activePeriod: '24-06-25 to 30-06-25',
      status: 'Active',
      audience: 'All PT Clients',
      count: 100,
    },
    {
      name: 'Offer Name-3',
      createdOn: '23-06-25 / 9:00 AM',
      schedule: '24-06-25 / 9:00 AM',
      activePeriod: '24-06-25 to 30-06-25',
      status: 'Active',
      audience: 'All PT Clients',
      count: 100,
    },
    {
      name: 'Offer Name-4',
      createdOn: '23-06-25 / 9:00 AM',
      schedule: '24-06-25 / 9:00 AM',
      activePeriod: '24-06-25 to 30-06-25',
      status: 'Active',
      audience: 'All PT Clients',
      count: 100,
    },
  ];

  return (
    <Box className="offer-console-preview-page">
      <Box className="offer-console-container">

        <Box className="header-section">
          <Typography variant="h5" component="h1" className="page-title">
            Offer Console - Preview
          </Typography>
       <Box className="header-actions">
  <Box className="search-input-wrapper">
    <SearchIcon className="search-icon" />
    <TextField
      variant="outlined"
      size="small"
      placeholder="Search"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="search-input"
    />
  </Box>
            <FormControl variant="outlined" size="small" className="date-dropdown">
         
              <Select
                value={createdDate}
                onChange={handleCreatedDateChange}
                displayEmpty 
                renderValue={(selected) => {
                  if (selected === '') {
                    return (
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <AccessTimeIcon fontSize="small" /> {/* Changed Icon */}
                        <Typography variant="body2" color="textSecondary">
                          Created Date
                        </Typography>
                      </Box>
                    );
                  }
                  return selected; 
                }}
                IconComponent={KeyboardArrowDownIcon}
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="last_week">Last Week</MenuItem>
                <MenuItem value="last_month">Last Month</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <Box className="pt-session-filter">
          <FormControl variant="outlined" size="small" className="pt-session-dropdown">
            <InputLabel id="pt-session-label">PT Session</InputLabel>
            <Select
              labelId="pt-session-label"
              id="pt-session"
              value={ptSession}
              label="PT Session"
              onChange={handlePtSessionChange}
              IconComponent={KeyboardArrowDownIcon}
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              <MenuItem value="session1">Session 1</MenuItem>
              <MenuItem value="session2">Session 2</MenuItem>
            </Select>
          </FormControl>
        </Box>

   
        <Box className="offer-cards-grid">
          {offersData.map((offer, index) => (
            <OfferCard key={index} {...offer} />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default OfferConsolePreview;