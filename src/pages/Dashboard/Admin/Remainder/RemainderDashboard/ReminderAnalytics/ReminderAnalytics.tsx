import React from 'react';
import {
  Card,
  CardContent,

  Box,
  Typography,
} from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined';
import remainder from '../../../../../../assets/media/gif/remainder.gif';

import './ReminderAnalytics.scss';

interface ReminderAnalyticsProps{
  branchId : Number
}

const analyticsData = [
  { icon: <SendOutlinedIcon />, label: 'Total Reminders Send', value: '500' },
  { icon: <PersonOutlineIcon />, label: 'Total Active', value: '200' },
  { icon: <AssignmentTurnedInOutlinedIcon />, label: 'Total Expired', value: '250' },
  { icon: <MarkEmailUnreadOutlinedIcon />, label: 'Total Unread', value: '50' },
];

const ReminderAnalytics:React.FC<ReminderAnalyticsProps> = () => {
  return (
    <Card className="analytics-card-rem-ana">
      <CardContent>

        <Box className="card-header-rem-ana">
          <Box className="card-title-rem-ana">
            <span className="title-icon-container-rem-ana">
              <img src={remainder} alt="Analytics" className="header-gif-rem-ana" />
            </span>
            <Typography variant="h6" className="title-text-rem-ana">
              Reminder Analytics
            </Typography>
          </Box>
          {/* <IconButton size="small">
            <MoreVertIcon />
          </IconButton> */}
        </Box>


        <Box className="stats-grid-rem-ana">
          {analyticsData.map((item, index) => (
            <Card key={index} className="stat-card-rem-ana" variant="outlined">
              <Box className="stat-content-rem-ana">
                <span className="stat-icon-container-rem-ana">{item.icon}</span>
                <Box className="stat-text-rem-ana">
                  <Typography className="stat-label-rem-ana">{item.label}</Typography>
                  <Typography className="stat-value-rem-ana">{item.value}</Typography>
                </Box>
              </Box>
            </Card>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ReminderAnalytics;
