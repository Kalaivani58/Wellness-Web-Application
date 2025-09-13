import React, { useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider
} from '@mui/material';
import { Close, CheckCircle } from '@mui/icons-material';
import './FeedbackModal.scss';

interface SubTaskModalProps {
  open: boolean;
  onClose: () => void;
}

const SubTaskModal: React.FC<SubTaskModalProps> = ({ open, onClose }) => {
  return (
    <Modal open={open} onClose={onClose} className="sub-task-modal-container">
      <Box className="sub-task-modal-content">
        <Box className="sub-task-modal-header">
          <Typography variant="h6" className="sub-task-modal-title">Sub-Task</Typography>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
        <Box className="sub-task-outer-card">
          <Box className="sub-task-inner-card">
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow className="sub-task-table-header-row">
                    <TableCell>Sub-Task ID</TableCell>
                    <TableCell>Commands</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Completed On</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow className="sub-task-table-body-row">
                    <TableCell>ST-01</TableCell>
                    <TableCell>Scheduled maintenance visit</TableCell>
                    <TableCell>Resolved</TableCell>
                    <TableCell>16/05/2025 03:00 PM</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  taskData: any;
}

const questionsData = [
  { qNo: 'Q1', question: 'How would you rate the cleanliness of the gym facility?', category: 'Service', score: '3/5' },
  { qNo: 'Q2', question: 'How satisfied are you with the equipment availability and condition?', category: 'Employee', score: '2/5' },
  { qNo: 'Q3', question: 'How do you rate the trainer\'s professionalism and support?', category: 'Service', score: '4/5' },
  { qNo: 'Q4', question: 'How would you rate the cleanliness of the gym facility?', category: 'Employee', score: '2/5' },
  { qNo: 'Q5', question: 'How would you rate the cleanliness of the gym facility?', category: 'Service', score: '4/5' },
  { qNo: 'Q6', question: 'How would you rate the overall ambiance and environment of the gym?', category: 'Employee', score: '3/5' },
  { qNo: 'Q7', question: 'How would you rate the cleanliness of the gym facility?', category: 'Sentiment', score: '4/5' },
  { qNo: 'Q8', question: 'How likely are you to recommend this gym to a friend or colleague?', category: 'Sentiment', score: '4/5' },
  { qNo: 'Q9', question: 'How would you rate the cleanliness of the gym facility?', category: 'Service', score: '4/5' },
  { qNo: 'Q10', question: 'How satisfied are you with the equipment availability and condition?', category: 'Sentiment', score: '3/5' },
];

const FeedbackModal: React.FC<FeedbackModalProps> = ({ open, onClose, taskData }) => {
  const [subTaskModalOpen, setSubTaskModalOpen] = useState(false);

  const handleOpenSubTaskModal = () => setSubTaskModalOpen(true);
  const handleCloseSubTaskModal = () => setSubTaskModalOpen(false);

  if (!taskData) return null;

  return (
    <>
      <Modal open={open} onClose={onClose} className="feedback-modal-container">
        <Box className="feedback-modal-content">
     
          <Box className="modal-header">
            <Typography variant="h6" className="modal-title">Task Details</Typography>
            <IconButton onClick={onClose} size="small">
              <Close />
            </IconButton>
          </Box>

          <Divider />

       
          <div className="modal-body-flex">
          
            <div className="details-section">
              <Box className="details-box">
                <Typography variant="h6" className="details-title">Details</Typography>
                <TableContainer>
                  <Table>
                    <TableBody>
                      <TableRow><TableCell className="detail-label">Member Name</TableCell><TableCell className="detail-value">: Nitesh</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Member ID</TableCell><TableCell className="detail-value">: 848392</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Service</TableCell><TableCell className="detail-value">: {taskData.service}</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Area</TableCell><TableCell className="detail-value">: {taskData.area}</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Category</TableCell><TableCell className="detail-value">: {taskData.category}</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Issue</TableCell><TableCell className="detail-value">: {taskData.issue}</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Created On</TableCell><TableCell className="detail-value">: 16/05/2025 10:00 AM</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Assignee</TableCell><TableCell className="detail-value">: {taskData.assignee}</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">SLA (hrs)</TableCell><TableCell className="detail-value">: {taskData.sla}</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Escalation Assignee</TableCell><TableCell className="detail-value">: {taskData.escalation}</TableCell></TableRow>
                      <TableRow><TableCell className="detail-label">Status</TableCell><TableCell className="detail-value">: {taskData.status}</TableCell></TableRow>
                      <TableRow>
                        <TableCell className="detail-label">Sub-Tasks</TableCell>
                        <TableCell className="detail-value">
                          <Button variant="outlined" size="small" className="view-button" onClick={handleOpenSubTaskModal}>View</Button>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </div>

          
            <div className="questions-section">
              <TableContainer className="questions-table-container">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Q.No</TableCell>
                      <TableCell>Questions</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Score</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {questionsData.map((row) => (
                      <TableRow key={row.qNo}>
                        <TableCell>{row.qNo}</TableCell>
                        <TableCell className="question-text">{row.question}</TableCell>
                        <TableCell><span className="category-chip">{row.category}</span></TableCell>
                        <TableCell>{row.score}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </div>

   
          <Box className="modal-footer">
            <Button variant="outlined" className="cancel-button" onClick={onClose}>Cancel</Button>
            <Button variant="contained" className="resolved-button" endIcon={<CheckCircle />}>Mark as Resolved</Button>
          </Box>
        </Box>
      </Modal>


      <SubTaskModal open={subTaskModalOpen} onClose={handleCloseSubTaskModal} />
    </>
  );
};

export default FeedbackModal;
