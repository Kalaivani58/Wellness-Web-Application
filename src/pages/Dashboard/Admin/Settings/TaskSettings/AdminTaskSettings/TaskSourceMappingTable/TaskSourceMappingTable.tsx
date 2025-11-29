import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch,
  Menu,
  MenuItem,
  Typography,
  Link as MuiLink,
  TablePagination
} from '@mui/material';
import { ArrowDropDown, FilterList, Category, Build, CheckCircle } from '@mui/icons-material';
import searchGif from "../../../../../../../assets/media/gif/search.gif";
import FeedbackModal from './FeedbackModal/FeedbackModal';
import InventoryModal from './InventoryModal/InventoryModal';
import './TaskSourceMappingTable.scss';

interface TaskRow {
  sNo: number;
  taskId: string;
  service: string;
  area: string;
  category: string;
  issue: string;
  assignee: string;
  sla: string;
  escalation: string;
  autoReopen: boolean;
  notification: string;
  status: string;
}

const filterOptions = {
  service: ['Feedback', 'Inventory', 'Survey'],
  area: [
    'Membership', 
    'PT Session', 
    'Class', 
    'Campaign', 
    'Engagement Session', 
    'Operational Inventory', 
    'Promotional Inventory'
  ],
  category: {
    'Feedback': ['Employee', 'Service'],
    'Promotional Inventory': ['Item Not Found', 'Mismatch'],
    'Operational Inventory': ['Needs Maintenance', 'Replacement Required', 'Item Not Found', 'Decommissioned']
  },
  status: ['Open', 'In Progress', 'Resolved']
};

const initialMockData: TaskRow[] = [
  { sNo: 1, taskId: '#TK1234', service: 'Feedback', area: 'PT Session', category: 'Employee', issue: 'Score < 3', assignee: 'Front Desk', sla: '10 hrs', escalation: 'Service Head', autoReopen: true, notification: 'Email, In-App', status: 'Open' },
  { sNo: 2, taskId: '#TK1235', service: 'Inventory', area: 'Operational', category: 'Needs Maintenance', issue: 'Treadmill', assignee: 'Admin', sla: '20 hrs', escalation: 'Maintenance Head', autoReopen: true, notification: 'Email, SMS', status: 'In Process' },
  { sNo: 3, taskId: '#TK1236', service: 'Inventory', area: 'Promotional', category: 'Mismatch', issue: 'T-Shirt count', assignee: 'Admin', sla: '20 hrs', escalation: 'Inventory Head', autoReopen: true, notification: 'Email', status: 'Resolved' },
  { sNo: 4, taskId: '#TK1237', service: 'Feedback', area: 'Class', category: 'Service', issue: 'Music Volume', assignee: 'Floor Manager', sla: '5 hrs', escalation: 'Branch Manager', autoReopen: false, notification: 'In-App', status: 'Open' },
];

const TaskSourceMappingTable: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentMenu, setCurrentMenu] = useState<keyof typeof filterOptions | ''>('');
  const [selectedFilter, setSelectedFilter] = useState<{ [key: string]: string }>({});
  const [isFeedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [isInventoryModalOpen, setInventoryModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskRow | null>(null);
  const [rows, setRows] = useState<TaskRow[]>(initialMockData);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleOpenModal = (task: TaskRow) => {
    setSelectedTask(task);
    if (task.service === 'Feedback') setFeedbackModalOpen(true);
    else if (task.service === 'Inventory') setInventoryModalOpen(true);
  };

  const handleCloseModals = () => {
    setFeedbackModalOpen(false);
    setInventoryModalOpen(false);
    setSelectedTask(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>, menu: keyof typeof filterOptions) => {
    setAnchorEl(event.currentTarget);
    setCurrentMenu(menu);
  };

  const handleClose = (value?: string) => {
    if (value && currentMenu) {
      setSelectedFilter(prev => ({ ...prev, [currentMenu]: value }));
    }
    setAnchorEl(null);
  };

  const getCategoryOptions = () => {
    const allCategories = Object.values(filterOptions.category).flat();
    return [...new Set(allCategories)];
  };

  const handleToggle = (index: number) => {
    setRows(prev =>
      prev.map((row, i) => (i === index ? { ...row, autoReopen: !row.autoReopen } : row))
    );
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const getIcon = (menu: string) => {
    switch (menu) {
      case 'service': return <Build fontSize="small" />;
      case 'area': return <Category fontSize="small" />;
      case 'status': return <CheckCircle fontSize="small" />;
      default: return <FilterList fontSize="small" />;
    }
  };

  const getMenuOptions = () => {
    if (!currentMenu) return [];
    
    if (currentMenu === 'category') {
      return getCategoryOptions();
    }
    
    return (filterOptions[currentMenu] as string[]) || [];
  };

  return (
    <Box className="tasks-source-mapping-container">
      <Card className="tasks-card-container">
        <CardContent>
          <Box className="tasks-header">
            <Typography variant="h6" className="tasks-title">Task Source Mapping Table</Typography>
            <Box className="tasks-filters">
              {(['service', 'area', 'category', 'status'] as const).map((menu) => (
                <Button
                  key={menu}
                  className="tasks-filter-button"
                  endIcon={<ArrowDropDown />}
                  startIcon={getIcon(menu)}
                  onClick={(e) => handleClick(e, menu)}
                >
                  {selectedFilter[menu] || menu.charAt(0).toUpperCase() + menu.slice(1)}
                </Button>
              ))}
            </Box>
          </Box>

          <Box className="tasks-toolbar">
            <TextField
              size="small"
              placeholder="Search"
              variant="outlined"
              className="tasks-search-input"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchGif} alt="search" className="tasks-images" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <TableContainer className="tasks-table-container-wrapper">
            <Table className="tasks-table" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Task ID</TableCell>
                  <TableCell>Service</TableCell>
                  <TableCell>Area</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Issue</TableCell>
                  <TableCell>Assignee</TableCell>
                  <TableCell>SLA (hrs)</TableCell>
                  <TableCell>Escalation Assignee</TableCell>
                  <TableCell>Auto-Reopen On No Reply</TableCell>
                  <TableCell>Final Notification Channel(s)</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Sub-Task</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row, index) => (
                  <TableRow key={row.sNo}>
                    <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                    <TableCell>
                      <MuiLink
                        component="button"
                        variant="body2"
                        onClick={() => handleOpenModal(row)}
                        className="tasks-id-link"
                      >
                        {row.taskId}
                      </MuiLink>
                    </TableCell>
                    <TableCell>{row.service}</TableCell>
                    <TableCell>{row.area}</TableCell>
                    <TableCell>{row.category}</TableCell>
                    <TableCell>{row.issue}</TableCell>
                    <TableCell>{row.assignee}</TableCell>
                    <TableCell>{row.sla}</TableCell>
                    <TableCell>{row.escalation}</TableCell>
                    <TableCell>
                      <Switch
                        className="tasks-status-switch"
                        checked={row.autoReopen}
                        size="small"
                        onChange={() => handleToggle(index)}
                      />
                    </TableCell>
                    <TableCell>{row.notification}</TableCell>
                    <TableCell>
                      <span className={`status-${row.status.toLowerCase().replace(' ', '-')}`}>
                        {row.status}
                      </span>
                    </TableCell>
                    <TableCell>--</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[10]}
            component="div"
            count={rows.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => handleClose()}
          >
            {getMenuOptions().map((option) => (
               <MenuItem key={option} onClick={() => handleClose(option)}>
                 {option}
               </MenuItem>
            ))}
          </Menu>
        </CardContent>
      </Card>

      <FeedbackModal
        open={isFeedbackModalOpen}
        onClose={handleCloseModals}
        taskData={selectedTask}
      />
      <InventoryModal
        open={isInventoryModalOpen}
        onClose={handleCloseModals}
        taskData={selectedTask}
      />
    </Box>
  );
};

export default TaskSourceMappingTable;