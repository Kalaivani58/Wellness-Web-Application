import React from 'react';
import { Dialog, DialogTitle, IconButton, Divider, Box, TextField, Button } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import './CommentsPopup.scss';

interface CommentsPopupProps {
  open: boolean;
  onClose: () => void;
}

const CommentsPopup: React.FC<CommentsPopupProps> = ({ open, onClose }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth className="comments-popup-dialog">
      <Box className="comments-popup">
        <Box className="header">
          <DialogTitle className="title">Comments</DialogTitle>
          <IconButton onClick={onClose} className="close-button">
            <CloseIcon />
          </IconButton>
        </Box>

        <Box className="content">
          <Box className="left-section">
            <TextField
              multiline
              minRows={10}
              fullWidth
              placeholder="Type your comment..."
              className='comment-field'
            />
            <Button variant="contained" className="action-button">Rephrase</Button>
          </Box>

          <Divider orientation="vertical" flexItem className="vertical-divider" />

          <Box className="right-section">
            <TextField
              multiline
              minRows={10}
              fullWidth
              placeholder="Rephrased comment..."
              className='comment-field'
            />
            <Button variant="contained" className="action-button">Keep It</Button>
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
};

export default CommentsPopup;
