import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  InputAdornment,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Menu,
  MenuItem
} from '@mui/material';
import searchGif from "../../../../../assets/media/gif/search.gif";
import { ExpandMore } from '@mui/icons-material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';
import './DataStructureTask.scss';

import ServiceManagement from '../../Settings/TaskSettings/MDTaskSettings/ServiceManagement/ServiceManagement';
import TaskSourceMappingTable from '../../Settings/TaskSettings/AdminTaskSettings/TaskSourceMappingTable/TaskSourceMappingTable';


const useUserRole = () => {
  return 'md'; 
};

interface TasksDataViewProps {
  branchId: number;
}

const mockTasks = [
  { sNo: 1, taskId: 'TSK-001', service: 'Feedback', description: 'Low rating PT', due: '15/06/2025', status: 'Open', assignedTo: 'PT Head' },
  { sNo: 2, taskId: 'TSK-002', service: 'Inventory', description: 'Treadmill noise', due: '15/06/2025', status: 'In Progress', assignedTo: 'Admin' },
  { sNo: 3, taskId: 'TSK-003', service: 'Feedback', description: 'Low rating Membership', due: '15/06/2025', status: 'Resolved', assignedTo: 'FOM' },
];

const serviceTypes = [
  'Membership Renewal', 'PT Session', 'PT Renewal', 'Class', 'Campaign', 'Inventory', 'Feedback', 'Survey'
];

const statuses = ['Open', 'In Progress', 'Resolved'];

const getStatusDotClass = (status: string) => {
  switch (status) {
    case 'Open': return 'open';
    case 'In Progress': return 'in-progress';
    case 'Resolved': return 'resolved';
    default: return '';
  }
};

const DataStructureTask: React.FC<TasksDataViewProps> = ({ }) => {
  const userRole = useUserRole();


  if (userRole === 'admin') {
    return <TaskSourceMappingTable />;
  }

  if (userRole === 'md') {
    return <ServiceManagement />;
  }


  const [search, setSearch] = useState('');
  const [serviceTypeAnchorEl, setServiceTypeAnchorEl] = useState<null | HTMLElement>(null);
  const [statusAnchorEl, setStatusAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [selectedServiceType, setSelectedServiceType] = useState('Service Type');
  const [selectedStatus, setSelectedStatus] = useState('Status');

  const handleServiceTypeClick = (event: React.MouseEvent<HTMLElement>) => setServiceTypeAnchorEl(event.currentTarget);
  const handleStatusClick = (event: React.MouseEvent<HTMLElement>) => setStatusAnchorEl(event.currentTarget);
  const handleMenuClose = () => {
    setServiceTypeAnchorEl(null);
    setStatusAnchorEl(null);
  };
  const handleServiceTypeSelect = (serviceType: string) => {
    setSelectedServiceType(serviceType);
    handleMenuClose();
  };
  const handleStatusSelect = (status: string) => {
    setSelectedStatus(status);
    handleMenuClose();
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box className="tasks-data-view-container">
        <Paper className="taskes-data-card-container" elevation={0}>
          <Box className="taskes-data-toolbar">
            <TextField
              placeholder="Search"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="taskes-data-search"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchGif} alt="search" className="taskes-data-search-icon" />
                  </InputAdornment>
                ),
              }}
            />
            <Box className="taskes-data-filters">
              <DatePicker
                value={selectedDate}
                onChange={(newDate) => setSelectedDate(newDate)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Date"
                    placeholder="Select Date"
                    size="small"
                    className="taskes-data-filter-select date-picker-input"
                  />
                )}
              />

              <Button className="taskes-data-filter-button" endIcon={<ExpandMore />} onClick={handleServiceTypeClick}>
                {selectedServiceType}
              </Button>
              <Menu anchorEl={serviceTypeAnchorEl} open={Boolean(serviceTypeAnchorEl)} onClose={handleMenuClose}>
                {serviceTypes.map((type) => (
                  <MenuItem key={type} onClick={() => handleServiceTypeSelect(type)}>{type}</MenuItem>
                ))}
              </Menu>

              <Button className="taskes-data-filter-button" endIcon={<ExpandMore />} onClick={handleStatusClick}>
                {selectedStatus}
              </Button>
              <Menu anchorEl={statusAnchorEl} open={Boolean(statusAnchorEl)} onClose={handleMenuClose}>
                {statuses.map((status) => (
                  <MenuItem key={status} onClick={() => handleStatusSelect(status)}>{status}</MenuItem>
                ))}
              </Menu>
            </Box>
          </Box>

          <TableContainer>
            <Table className="taskes-data-table">
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Task ID</TableCell>
                  <TableCell>Service</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Due</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Assigned To</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mockTasks.map((task) => (
                  <TableRow key={task.sNo}>
                    <TableCell>{task.sNo}</TableCell>
                    <TableCell className="task-id">{task.taskId}</TableCell>
                    <TableCell>{task.service}</TableCell>
                    <TableCell>{task.description}</TableCell>
                    <TableCell>{task.due}</TableCell>
                    <TableCell>
                      <Box className="taskes-data-status-cell">
                        <Box className={`taskes-data-status-dot ${getStatusDotClass(task.status)}`} />
                        {task.status}
                      </Box>
                    </TableCell>
                    <TableCell>{task.assignedTo}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </LocalizationProvider>
  );
};

export default DataStructureTask;