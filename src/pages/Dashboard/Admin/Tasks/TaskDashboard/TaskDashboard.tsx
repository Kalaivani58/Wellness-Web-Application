import React from 'react';
import { Box,  } from '@mui/material';
import TasksByServiceModule from './TasksByServiceModule/TasksByServiceModule';
import TaskTrendOverTime from './TaskTrendOverTime/TaskTrendOverTime';
import IndividualKpi from './IndividualKpi/IndividualKpi';
import './TaskDashboard.scss';

const TaskDashboard: React.FC = () => {
  return (
   
    <Box className="tasks-dashboard">
      <TasksByServiceModule />
      <TaskTrendOverTime />
      <IndividualKpi />
 
    </Box>
  );
};

export default TaskDashboard;
