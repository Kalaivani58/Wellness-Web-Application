import React, { useState } from "react";
import {
  Modal,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableHead,
  Button,
  IconButton,
  Divider,
  Card,
  CardContent,
  TextField,
  MenuItem,
} from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import AddIcon from "@mui/icons-material/Add";
import { SubTask } from "../ServiceManagement";
import "./TaskDetailsModal.scss";


interface SubTaskModalProps {
  open: boolean;
  onClose: () => void;
  mode: "view" | "add";
  onSubmit: (newSubTask: SubTask) => void;
}

const SubTaskModal: React.FC<SubTaskModalProps> = ({ open, onClose, mode, onSubmit }) => {
  const [commands, setCommands] = useState("");
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [completedOn, setCompletedOn] = useState<Date | null>(null);
  const [status, setStatus] = useState<string>("---");
  const isViewMode = mode === "view";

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
  

  const clearFields = () => {
    setCommands("");
    setDeadline(null);
    setCompletedOn(null);
    setStatus("---");
    setErrors({
      commands: false,
      deadline: false,
      status: false,
      completedOn: false,
    });
  };
 


  const handleSubmit = () => {
    if (!validate()) {
      return;
    }
    onSubmit({
      id: `ST-${Math.floor(100 + Math.random() * 900)}`,
      commands,
      deadline: deadline ? deadline.toLocaleString() : "N/A",
      status,
      completedOn: completedOn ? completedOn.toLocaleString() : "N/A",
    });
    

    clearFields(); 
  };
  

  const handleCommandsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCommands(e.target.value);
    if (errors.commands && e.target.value) {
      setErrors(prev => ({ ...prev, commands: false }));
    }
  };

  const handleDeadlineChange = (newValue: Date | null) => {
    setDeadline(newValue);
    if (errors.deadline && newValue) {
      setErrors(prev => ({ ...prev, deadline: false }));
    }
  };
  
  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStatus(e.target.value);
    if (errors.status && e.target.value !== "---") {
      setErrors(prev => ({ ...prev, status: false }));
    }
  };
  
  const handleCompletedOnChange = (newValue: Date | null) => {
    setCompletedOn(newValue);
    if (errors.completedOn && newValue) {
      setErrors(prev => ({ ...prev, completedOn: false }));
    }
  };


  return (
    <Modal
      open={open}
      onClose={onClose}
      className="sub-task-modal-container"
      aria-labelledby="sub-task-modal"
    >
      <Card className="sub-task-modal-outer-card">
        <CardContent>
          <Box className="sub-task-modal-header">
            <Typography variant="h6" className="title">{isViewMode ? "View Sub-Task" : "Add Sub-Task"}</Typography>
            <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
          </Box>
          <Card className="sub-task-modal-inner-card">
            <CardContent>
              <Table className="sub-task-add-table">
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
                    <TableCell>{isViewMode ? "ST-001" : "Auto Fill"}</TableCell>
                    <TableCell>
                      {isViewMode ? "Sample Command" :
                        <TextField
                          variant="outlined"
                          size="small"
                          placeholder="Enter"
                          fullWidth value={commands}
                          onChange={handleCommandsChange}
                          error={errors.commands}
                          helperText={errors.commands ? "This field is required" : ""}
                        />}
                    </TableCell>
                    <TableCell>
                      {isViewMode ? "17/05/2025 10:00 AM" :
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DateTimePicker
                            label="Set Date & Time"
                            value={deadline}
                            onChange={handleDeadlineChange}
                            renderInput={(params) =>
                              <TextField
                                {...params}
                                size="small"
                                fullWidth
                                error={errors.deadline}
                                helperText={errors.deadline ? "This field is required" : ""}
                              />}
                          />
                        </LocalizationProvider>
                      }
                    </TableCell>
                    <TableCell>
                      {isViewMode ? "In Process" :
                        <TextField
                          select
                          size="small"
                          fullWidth value={status}
                          onChange={handleStatusChange}
                          error={errors.status}
                          helperText={errors.status ? "This field is required" : ""}
                        >
                          <MenuItem value="---">---</MenuItem>
                          <MenuItem value="Open">Open</MenuItem>
                          <MenuItem value="In Process">In Process</MenuItem>
                          <MenuItem value="Resolved">Resolved</MenuItem>
                        </TextField>
                      }
                    </TableCell>
                    <TableCell>
                      {isViewMode ? "--" :
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <DateTimePicker
                            label="Completed On"
                            value={completedOn}
                            onChange={handleCompletedOnChange}
                            renderInput={(params) =>
                              <TextField
                                {...params}
                                size="small"
                                fullWidth
                                error={errors.completedOn}
                                helperText={errors.completedOn ? "This field is required" : ""}
                              />}
                          />
                        </LocalizationProvider>
                      }
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <Box className="sub-task-modal-footer">
                <Button variant="outlined" onClick={onClose} className="cancel-btn">Cancel</Button>
                <Button variant="contained" className="save-btn" endIcon={<SendIcon />} disabled={isViewMode} onClick={handleSubmit}>Send</Button>
              </Box>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </Modal>
  );
};

interface TaskDetailsModalProps {
  open: boolean;
  onClose: () => void;
  onAddSubTask: (newSubTask: SubTask) => void;
}

const detailsData = [
    { label: "Member Name", value: "Nithesh" },
    { label: "Member ID", value: "848392" },
    { label: "Service", value: "Feedback" },
    { label: "Area", value: "PT Session" },
    { label: "Issue", value: "Score <3" },
    { label: "Created On", value: "16/05/2025 10:00 AM" },
    { label: "Assignee", value: "Front Desk" },
    { label: "SLA (hrs)", value: "10 hrs" },
    { label: "Escalation Assigner", value: "Service Head" },
    { label: "Status", value: "In Process" },
];

const questions = [
    { id: "Q1", text: "How would you rate the cleanliness of the gym facility?", category: "Service", score: "3/5" },
    { id: "Q2", text: "How satisfied are you with the equipment availability and condition?", category: "Employee", score: "2/5" },
    { id: "Q3", text: "How do you rate the trainer’s professionalism and support?", category: "Service", score: "4/5" },
    { id: "Q4", text: "How would you rate the cleanliness of the gym facility?", category: "Employee", score: "2/5" },
    { id: "Q5", text: "How would you rate the cleanliness of the gym facility?", category: "Service", score: "4/5" },
    { id: "Q6", text: "How would you rate the overall ambience and environment of the gym?", category: "Employee", score: "3/5" },
    { id: "Q7", text: "How would you rate the cleanliness of the gym facility?", category: "Sentiment", score: "4/5" },
    { id: "Q8", text: "How likely are you to recommend this gym to a friend or colleague?", category: "Sentiment", score: "4/5" },
    { id: "Q9", text: "How would you rate the cleanliness of the gym facility?", category: "Service", score: "4/5" },
    { id: "Q10", text: "How satisfied are you with the equipment availability and condition?", category: "Sentiment", score: "3/5" },
];

const TaskDetailsModal: React.FC<TaskDetailsModalProps> = ({ open, onClose, onAddSubTask }) => {
  const [subTaskModalOpen, setSubTaskModalOpen] = useState(false);
  const [subTaskModalMode, setSubTaskModalMode] = useState<"view" | "add">("view");
  const [subTasks, setSubTasks] = useState<SubTask[]>([]);


  const handleOpenSubTaskModal = (mode: "view" | "add") => {
    setSubTaskModalMode(mode);
    setSubTaskModalOpen(true);
  };

  const handleAddSubTaskInternal = (newSubTask: SubTask) => {
    setSubTasks(prevTasks => [...prevTasks, newSubTask]);
    onAddSubTask(newSubTask);
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        className="task-details-modal-container"
        aria-labelledby="task-details-modal"
      >
        <Box className="task-details-modal-content">
          <Box className="task-details-header">
            <Typography variant="h6" className="header-title">Task Details</Typography>
            <IconButton onClick={onClose}><CloseIcon /></IconButton>
          </Box>
          <Divider />
          <Box className="task-details-body">
            <Box className="task-details-left">
              <Typography variant="h6" className="details-title">Details</Typography>
              <Box className="details-grid">
                {detailsData.map(item => (
                  <React.Fragment key={item.label}>
                    <Typography className="detail-label">{item.label}</Typography>
                    <Typography className="detail-value">: {item.value}</Typography>
                  </React.Fragment>
                ))}
              </Box>

              <Box className="feedback-section">
                <Typography variant="h6" className="feedback-title">Feedback</Typography>
                
                {subTasks.length > 0 ? (
                  subTasks.map((task, index) => (
                    <Box key={task.id} className="sub-task-info">
                      <Typography className="sub-task-label">{`Sub-Task-${index + 1}`}</Typography>
                      <Typography className="sub-task-value">: {task.commands}</Typography>
                    </Box>
                  ))
                ) : (
                  <Box className="sub-task-info">
                    <Typography className="sub-task-label">Sub-Tasks-1</Typography>
                    <Typography className="sub-task-value">: ---</Typography>
                  </Box>
                )}
                
                <Box className="sub-tasks-buttons">
                  <Button variant="outlined" size="small" className="task-details-view-btn" onClick={() => handleOpenSubTaskModal("view")}>View</Button>
                  <Button variant="contained" size="small" className="task-details-add-btn" endIcon={<AddIcon />} onClick={() => handleOpenSubTaskModal("add")}>Add</Button>
                </Box>
              </Box>
            </Box>
            <Box className="task-details-right">
              <Table size="small" className="questions-table">
                <TableHead>
                  <TableRow className="task-details-table-header">
                    <TableCell align="center">Q.No</TableCell>
                    <TableCell align="left">Questions</TableCell>
                    <TableCell align="center">Category</TableCell>
                    <TableCell align="center">Score</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {questions.map((q) => (
                    <TableRow key={q.id} className="task-details-table-row">
                      <TableCell align="center">{q.id}</TableCell>
                      <TableCell align="left" className="task-details-question">{q.text}</TableCell>
                      <TableCell align="center"><span className="task-details-chip">{q.category}</span></TableCell>
                      <TableCell align="center">{q.score}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Box>
          <Box className="task-details-footer">
            <Button variant="outlined" onClick={onClose} className="task-details-cancel-btn">Cancel</Button>
            <Button variant="contained" className="task-details-send-btn" endIcon={<SendIcon />} onClick={onClose}>Send</Button>
          </Box>
        </Box>
      </Modal>

      <SubTaskModal
        open={subTaskModalOpen}
        onClose={() => setSubTaskModalOpen(false)}
        mode={subTaskModalMode}
        onSubmit={handleAddSubTaskInternal}
      />
    </>
  );
};

export default TaskDetailsModal;