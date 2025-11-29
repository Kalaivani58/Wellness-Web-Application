import React, { useState } from "react";
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  TextField,
  InputAdornment,
  Switch,
  Box,
  FormControl,
  Select,
  MenuItem,
  IconButton,
  Modal,
  Button,
  CardContent,
  Rating,
  TablePagination,
  TableContainer
} from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import CategoryIcon from "@mui/icons-material/Category";
import BuildIcon from "@mui/icons-material/Build";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import "./ServiceManagement.scss";
import searchGif from "../../../../../../../assets/media/gif/search.gif";
import TaskDetailsModal from "./TaskDetailsModal/TaskDetailsModal";
import RiskTaskModal from "./RiskTaskModal/RiskTaskModal";
import InventoryModal from "../../AdminTaskSettings/TaskSourceMappingTable/InventoryModal/InventoryModal";

export interface Task {
  id: string;
  service: string;
  area: string;
  category: string;
  issue: string;
  assignee: string;
  sla: string;
  escalation: string;
  autoReopen: boolean;
  feedbackChannels: string;
  status: string;
  rating?: number | null;
}

export interface SubTask {
  id: string;
  commands: string;
  deadline: string;
  status: string;
  completedOn: string;
}

const initialTasks: Task[] = [
  { id: "#TK1234", service: "Feedback", area: "PT Session", category: "Employee", issue: "Score < 3", assignee: "Front Desk", sla: "10 hrs", escalation: "Service Head", autoReopen: true, feedbackChannels: "Email, In-App", status: "Open", rating: 0 },
  { id: "#TK1235", service: "Inventory", area: "Operational", category: "Needs Maintenance", issue: "Treadmill", assignee: "Admin", sla: "20 hrs", escalation: "Maintenance Head", autoReopen: true, feedbackChannels: "Email, SMS", status: "In Progress", rating: 0 },
  { id: "#TK1236", service: "Inventory", area: "Promotional", category: "Mismatch", issue: "T-Shirt count", assignee: "Admin", sla: "20 hrs", escalation: "Inventory Head", autoReopen: true, feedbackChannels: "Email", status: "Resolved", rating: 4 },
];

interface AddSubTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (newSubTask: SubTask) => void;
}

const AddSubTaskModal: React.FC<AddSubTaskModalProps> = ({ open, onClose, onSubmit }) => {
  const [commands, setCommands] = useState("");
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [completedOn, setCompletedOn] = useState<Date | null>(null);
  const [status, setStatus] = useState<string>("---");
  const [errors, setErrors] = useState({
    commands: false,
    deadline: false,
    status: false,
    completedOn: false,
  });

  const validate = () => {
    const newErrors = {
      commands: commands === "",
      deadline: deadline === null,
      status: status === "---",
      completedOn: completedOn === null,
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      id: `ST-${Math.floor(100 + Math.random() * 900)}`,
      commands,
      deadline: deadline ? deadline.toLocaleString() : "N/A",
      status,
      completedOn: completedOn ? completedOn.toLocaleString() : "N/A",
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} className="MDtaskservice-sub-task-modal-container">
      <Card className="MDtaskservice-sub-task-modal-outer-card">
        <CardContent>
          <Box className="MDtaskservice-sub-task-modal-header">
            <Typography variant="h6" className="MDtaskservice-title">Add Sub-Task</Typography>
            <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
          </Box>
          <Card className="MDtaskservice-sub-task-modal-inner-card">
            <CardContent>
              <Table className="MDtaskservice-sub-task-add-table">
                <TableHead>
                  <TableRow>
                    <TableCell>Sub-Task ID</TableCell>
                    <TableCell>Commands</TableCell>
                    <TableCell>Dead Line</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Completed On</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>Auto Fill</TableCell>
                    <TableCell>
                      <TextField
                        variant="outlined" size="small" placeholder="Enter"
                        fullWidth value={commands} onChange={(e) => setCommands(e.target.value)}
                        error={errors.commands}
                        helperText={errors.commands ? "This field is required" : ""}
                      />
                    </TableCell>
                    <TableCell>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DateTimePicker
                          label="Set Date & Time" value={deadline} onChange={setDeadline}
                          renderInput={(params) =>
                            <TextField {...params} size="small" fullWidth
                              error={errors.deadline}
                              helperText={errors.deadline ? "This field is required" : ""}
                            />}
                        />
                      </LocalizationProvider>
                    </TableCell>
                    <TableCell>
                      <TextField
                        select size="small" fullWidth value={status} onChange={(e) => setStatus(e.target.value)}
                        error={errors.status}
                        helperText={errors.status ? "This field is required" : ""}
                      >
                        <MenuItem value="---">---</MenuItem>
                        <MenuItem value="Open">Open</MenuItem>
                        <MenuItem value="In Process">In Process</MenuItem>
                        <MenuItem value="Resolved">Resolved</MenuItem>
                      </TextField>
                    </TableCell>
                    <TableCell>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DateTimePicker
                          label="Completed On" value={completedOn} onChange={setCompletedOn}
                          renderInput={(params) =>
                            <TextField {...params} size="small" fullWidth
                              error={errors.completedOn}
                              helperText={errors.completedOn ? "This field is required" : ""}
                            />}
                        />
                      </LocalizationProvider>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <Box className="MDtaskservice-sub-task-modal-footer">
                <Button variant="outlined" onClick={onClose} className="MDtaskservice-cancel-btn">Cancel</Button>
                <Button variant="contained" className="MDtaskservice-save-btn" endIcon={<SendIcon />} onClick={handleSubmit}>Send</Button>
              </Box>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </Modal>
  );
};

const ServiceManagement: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [areaFilter, setAreaFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [taskDetailsOpen, setTaskDetailsOpen] = useState<Task | null>(null);
  const [riskTaskOpen, setRiskTaskOpen] = useState<Task | null>(null);
  const [inventoryModalOpen, setInventoryModalOpen] = useState<Task | null>(null);
  const [mdFeedbackModalOpen, setMdFeedbackModalOpen] = useState(false);
  const [subTasks, setSubTasks] = useState<SubTask[]>([
    { id: "ST-01", commands: "Scheduled maintenance visit", deadline: "16/05/2025 05:00 PM", status: "Resolved", completedOn: "16/05/2025 03:00 PM" },
  ]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleToggle = (index: number) => {
    const updatedTasks = [...tasks];
    updatedTasks[index].autoReopen = !updatedTasks[index].autoReopen;
    setTasks(updatedTasks);
  };

  const handleRatingChange = (id: string, newValue: number | null) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, rating: newValue } : task
    );
    setTasks(updatedTasks);
  };

  const handleAddSubTask = (newSubTask: SubTask) => {
    setSubTasks(prevSubTasks => [...prevSubTasks, newSubTask]);
    setMdFeedbackModalOpen(false);
  };

  const handleTaskClick = (task: Task) => {
    if (task.status === "Resolved") {
      setRiskTaskOpen(task);
    } else if (task.service === 'Inventory') {
      setInventoryModalOpen(task);
    } else {
      setTaskDetailsOpen(task);
    }
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const areaOptions = ["Membership", "PT Session", "Class", "Campaign", "Engagement Session", "Operational Inventory", "Promotional Inventory"];
  const serviceOptions = ["Feedback", "Inventory", "Survey"];
  const categoryOptions = ["Employee", "Service", "Item Not Found", "Mismatch", "Needs Maintenance", "Replacement Required", "Decommissioned"];
  const statusOptions = ["Open", "In Progress", "Resolved"];

  return (
    <>
      <Card className="MDtaskservice-task-source-card">
        <Box className="MDtaskservice-header">
          <Box className="MDtaskservice-left-section">
            <Typography variant="h6" className="MDtaskservice-title">Task Source Mapping Table</Typography>
            <TextField
              size="small"
              placeholder="Search"
              variant="outlined"
              className="MDtaskservice-search-input"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchGif} alt="search" className="MDtaskservice-image" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Box className="MDtaskservice-header-actions">
            <FormControl size="small" className="MDtaskservice-filter-dropdown">
              <Select value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)} displayEmpty>
                <MenuItem value="">
                  <Box className="MDtaskservice-filter-menu-item">
                    <CategoryIcon fontSize="small" />
                    <Typography variant="body2" color="textSecondary">Area</Typography>
                  </Box>
                </MenuItem>
                {areaOptions.map((opt) => (<MenuItem key={opt} value={opt}>{opt}</MenuItem>))}
              </Select>
            </FormControl>
            <FormControl size="small" className="MDtaskservice-filter-dropdown">
              <Select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} displayEmpty>
                <MenuItem value="">
                  <Box className="MDtaskservice-filter-menu-item">
                    <BuildIcon fontSize="small" />
                    <Typography variant="body2" color="textSecondary">Service</Typography>
                  </Box>
                </MenuItem>
                {serviceOptions.map((opt) => (<MenuItem key={opt} value={opt}>{opt}</MenuItem>))}
              </Select>
            </FormControl>
            <FormControl size="small" className="MDtaskservice-filter-dropdown">
              <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} displayEmpty>
                <MenuItem value="">
                  <Box className="MDtaskservice-filter-menu-item">
                    <FilterListIcon fontSize="small" />
                    <Typography variant="body2" color="textSecondary">Category</Typography>
                  </Box>
                </MenuItem>
                {categoryOptions.map((opt) => (<MenuItem key={opt} value={opt}>{opt}</MenuItem>))}
              </Select>
            </FormControl>
            <FormControl size="small" className="MDtaskservice-filter-dropdown">
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} displayEmpty>
                <MenuItem value="">
                  <Box className="MDtaskservice-filter-menu-item">
                    <CheckCircleIcon fontSize="small" />
                    <Typography variant="body2" color="textSecondary">Status</Typography>
                  </Box>
                </MenuItem>
                {statusOptions.map((opt) => (<MenuItem key={opt} value={opt}>{opt}</MenuItem>))}
              </Select>
            </FormControl>
          </Box>
        </Box>
        <TableContainer className="MDtaskservice-table-container">
          <Table className="MDtaskservice-task-table" stickyHeader>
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
                <TableCell>Escalation Assigner</TableCell>
                <TableCell>Auto-Reopen</TableCell>
                <TableCell>Final Feedback (Channels)</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Rate Task</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tasks
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((task, index) => (
                <TableRow key={task.id}>
                  <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                  <TableCell className="MDtaskservice-task-id MDtaskservice-clickable" onClick={() => handleTaskClick(task)}>{task.id}</TableCell>
                  <TableCell>{task.service}</TableCell>
                  <TableCell>{task.area}</TableCell>
                  <TableCell>{task.category}</TableCell>
                  <TableCell>{task.issue}</TableCell>
                  <TableCell>{task.assignee}</TableCell>
                  <TableCell>{task.sla}</TableCell>
                  <TableCell>{task.escalation}</TableCell>
                  <TableCell>
                    <Switch checked={task.autoReopen} size="small" className="MDtaskservice-green-switch" onChange={() => handleToggle(index)} />
                  </TableCell>
                  <TableCell>{task.feedbackChannels}</TableCell>
                  <TableCell>{task.status}</TableCell>
                  <TableCell>
                    <Box display="flex" justifyContent="center">
                      <Rating
                        name={`rating-${task.id}`}
                        value={task.rating || 0}
                        readOnly={task.status !== "Resolved"}
                        onChange={(_event, newValue) => handleRatingChange(task.id, newValue)}
                        emptyIcon={<StarBorderIcon fontSize="inherit" />}
                      />
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10]}
          component="div"
          count={tasks.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>

      {taskDetailsOpen && (
        <TaskDetailsModal
          open={!!taskDetailsOpen}
          onClose={() => setTaskDetailsOpen(null)}
          onAddSubTask={handleAddSubTask}
        />
      )}

      {riskTaskOpen && (
        <RiskTaskModal
          open={!!riskTaskOpen}
          onClose={() => setRiskTaskOpen(null)}
          task={riskTaskOpen}
          subTasks={subTasks}
        />
      )}

      {inventoryModalOpen && (
        <InventoryModal
          open={!!inventoryModalOpen}
          onClose={() => setInventoryModalOpen(null)}
          taskData={inventoryModalOpen}
        />
      )}

      <AddSubTaskModal
        open={mdFeedbackModalOpen}
        onClose={() => setMdFeedbackModalOpen(false)}
        onSubmit={handleAddSubTask}
      />
    </>
  );
};

export default ServiceManagement;