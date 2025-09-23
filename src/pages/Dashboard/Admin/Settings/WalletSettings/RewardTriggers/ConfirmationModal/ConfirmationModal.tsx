import React from 'react';
import { Modal, Card, Typography, Box, Button, CardContent, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import './ConfirmationModal.scss';

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ open, onClose, onConfirm, title, message }) => {
  return (
    <Modal open={open} onClose={onClose}>
      <Box className="modal-container-del-pro-con">
        <Card className="modal-card-del-pro-con">
          <Box className="modal-header-del-pro-con">
            <Typography variant="h6" className="modal-title-del-pro-con">{title}</Typography>
            <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
          </Box>
          <CardContent>
            <Typography>{message}</Typography>
          </CardContent>
          <Box className="modal-footer-del-pro-con">
            <Button variant="outlined" className="cancel-btn-con" onClick={onClose}>Cancel</Button>
            <Button variant="contained" color="error" className="save-btn-con" onClick={onConfirm}>Delete</Button>
          </Box>
        </Card>
      </Box>
    </Modal>
  );
};

export default ConfirmationModal;