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
  TableRow,
  Divider,
  TableHead
} from '@mui/material';
import { Close, CheckCircle } from '@mui/icons-material';
import './InventoryModal.scss';


const SubTaskModal: React.FC<{ open: boolean; onClose: () => void; }> = ({ open, onClose }) => {
  return (
    <Modal open={open} onClose={onClose} className="sub-task-modal-container-inv">
      <Box className="sub-task-modal-content-inv">
        <Box className="sub-task-header-inv">
          <Typography variant="h6" className="sub-task-title-inv">Sub-Task</Typography>
          <IconButton onClick={onClose} size="small"><Close /></IconButton>
        </Box>
        <Box className="sub-task-outer-card-inv">
          <Box className="sub-task-inner-card-inv">
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow className="sub-task-table-header-row-inv">
                    <TableCell>Sub-Task ID</TableCell>
                    <TableCell>Commands</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Completed On</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow className="sub-task-table-body-row-inv">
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


interface InventoryModalProps {
  open: boolean;
  onClose: () => void;
  taskData: any;
}

const InventoryModal: React.FC<InventoryModalProps> = ({ open, onClose, taskData }) => {
  const [isSubTaskModalOpen, setSubTaskModalOpen] = useState(false);

  const handleOpenSubTaskModal = () => setSubTaskModalOpen(true);
  const handleCloseSubTaskModal = () => setSubTaskModalOpen(false);

  if (!taskData) {
    return null;
  }

  return (
    <>
      <Modal open={open} onClose={onClose} className="inventory-modal-container">
        <Box className="inventory-modal-content">
          <Box className="modal-header">
            <Typography variant="h6" className="modal-title">Task Details</Typography>
            <IconButton onClick={onClose} size="small"><Close /></IconButton>
          </Box>
          <Divider />
          <div className="inventory-body-flex">
            <div className="inventory-details-section">
              <Box className="inventory-details-box">
                <TableContainer>
                  <Table>
                    <TableBody>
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
            <div className="inventory-information-section">
              <Typography variant="h6" className="info-title">Information</Typography>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow><TableCell className="detail-label">Item Name</TableCell><TableCell className="detail-value">: Gym T-Shirt</TableCell></TableRow>
                    <TableRow><TableCell className="detail-label">SKU</TableCell><TableCell className="detail-value">: SKU-TSH-L-01</TableCell></TableRow>
                    <TableRow><TableCell className="detail-label">Current Stock</TableCell><TableCell className="detail-value">: 35</TableCell></TableRow>
                    <TableRow><TableCell className="detail-label">Threshold Set</TableCell><TableCell className="detail-value">: 50</TableCell></TableRow>
                    <TableRow><TableCell className="detail-label">Last Restocked On</TableCell><TableCell className="detail-value">: 10/06/2025</TableCell></TableRow>
                    <TableRow><TableCell className="detail-label">Vendor</TableCell><TableCell className="detail-value">: FitBrand Co.</TableCell></TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </div>
          <Box className="modal-footer">
            {/* Cancel button now closes the modal */}
            <Button variant="outlined" className="cancel-button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="contained" className="resolved-button" endIcon={<CheckCircle />}>
              Mark as Resolved
            </Button>
          </Box>
        </Box>
      </Modal>
      <SubTaskModal open={isSubTaskModalOpen} onClose={handleCloseSubTaskModal} />
    </>
  );
};

export default InventoryModal;
