import React from 'react';
import { Box,  } from '@mui/material';
import TasksByServiceModule from './TasksByServiceModule/TasksByServiceModule';
import TaskTrendOverTime from './TaskTrendOverTime/TaskTrendOverTime';
import IndividualKpi from './IndividualKpi/IndividualKpi';
import './TaskDashboard.scss';

interface TaskDashboardProps {
  branchId: number;
}

const TaskDashboard:React.FC<TaskDashboardProps> = ({ branchId }) => {
  return (
   
    <Box className="tasks-dashboard">
      <TasksByServiceModule branchId={branchId}/>
      <TaskTrendOverTime branchId={branchId} />
      <IndividualKpi branchId={branchId} />
 
    </Box>
  );
};

export default TaskDashboard;
