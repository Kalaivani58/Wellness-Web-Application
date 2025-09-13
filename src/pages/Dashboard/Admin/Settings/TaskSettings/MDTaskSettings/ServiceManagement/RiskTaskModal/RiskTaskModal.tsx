import React from "react";
import {
  Modal,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Button,
  IconButton,
  Card,
  CardContent,
  TableHead,
  Rating,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { SubTask, Task } from "../ServiceManagement";
import "./RiskTaskModal.scss";

interface RiskTaskModalProps {
  open: boolean;
  onClose: () => void;
  task: Task;
  subTasks: SubTask[];
}

const detailsData = (task: Task) => [
    { label: "Member Name", value: "Nithesh" },
    { label: "Member ID", value: "848392" },
    { label: "Service", value: task.service },
    { label: "Area", value: task.area },
    { label: "Issue", value: task.issue },
    { label: "Created On", value: "16/05/2025 10:00 AM" },
    { label: "Assignee", value: task.assignee },
    { label: "SLA (hrs)", value: task.sla },
    { label: "Escalation Assigner", value: task.escalation },
    { label: "Status", value: task.status },
];


const RiskTaskModal: React.FC<RiskTaskModalProps> = ({ open, onClose, task, subTasks }) => {
  const currentDetails = detailsData(task);

  return (
    <Modal open={open} onClose={onClose} className="risk-task-modal-container">
      <Box className="risk-task-modal-content">
        <Box className="risk-task-header">
          <Typography variant="h6" className="title">Task Details</Typography>
          <IconButton onClick={onClose}><CloseIcon /></IconButton>
        </Box>
        <Box className="risk-task-body">
          <Card className="details-left-panel">
            <CardContent>
              <Typography variant="h6" className="panel-title">Details</Typography>
              <Box className="details-grid">
                {currentDetails.map(item => (
                  <React.Fragment key={item.label}>
                    <Typography className="detail-label">{item.label}</Typography>
                    <Typography className="detail-value">: {item.value}</Typography>
                  </React.Fragment>
                ))}
              </Box>
              <Typography variant="h6" className="panel-title rating-title">Rating</Typography>
              <Box className="rating-section">
                <Typography className="detail-label">Rate Performance :</Typography>
                <Rating name="performance-rating" defaultValue={0} precision={0.5} emptyIcon={<StarBorderIcon fontSize="inherit" />} />
              </Box>
            </CardContent>
          </Card>
          <Box className="details-right-panel">
            <Table size="small" className="sub-tasks-table">
              <TableHead>
                <TableRow>
                  <TableCell>Sub-Task ID</TableCell><TableCell>Commands</TableCell>
                  <TableCell>Dead Line</TableCell><TableCell>Status</TableCell><TableCell>Completed On</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {subTasks.map((st) => (
                  <TableRow key={st.id}>
                    <TableCell>{st.id}</TableCell><TableCell>{st.commands}</TableCell>
                    <TableCell>{st.deadline}</TableCell><TableCell>{st.status}</TableCell>
                    <TableCell>{st.completedOn}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Box>
        <Box className="risk-task-footer">
          <Button variant="outlined" onClick={onClose} className="cancel-btn">Cancel</Button>
          <Button variant="contained" className="send-btn">Send</Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default RiskTaskModal;