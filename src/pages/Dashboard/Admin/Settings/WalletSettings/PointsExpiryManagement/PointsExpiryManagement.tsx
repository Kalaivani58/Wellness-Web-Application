import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Switch,
  Select,
  MenuItem,
  FormControl,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Modal,
  Fade,
  Backdrop,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import './PointsExpiryManagement.scss';

const PointsExpiryManagement = () => {
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [frequencies, setFrequencies] = useState<number[]>([10, 5, 2]);
  const [modalOpen, setModalOpen] = useState(false);
  const [newDay, setNewDay] = useState<number | ''>('');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [frequencyToDelete, setFrequencyToDelete] = useState<number | null>(null);

  const dayOptions = [1, 2, 3, 5, 7, 10, 14, 30];

  const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNotifyEnabled(event.target.checked);
  };

  const handleOpenModal = () => {
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setNewDay('');
  };

  const handleDayChange = (event: any) => {
    setNewDay(event.target.value as number);
  };

  const handleSaveFrequency = () => {
    if (newDay && !frequencies.includes(newDay as number)) {
      const updatedFrequencies = [...frequencies, newDay as number].sort(
        (a, b) => b - a
      );
      setFrequencies(updatedFrequencies);
    }
    handleCloseModal();
  };

  const handleFrequencyChange = (indexToChange: number, newValue: number) => {
    // Check if the new value is already in the list (excluding the current position)
    if (frequencies.some((freq, index) => index !== indexToChange && freq === newValue)) {
      return; // Already exists, do nothing
    }

    const updatedFrequencies = [...frequencies];
    updatedFrequencies[indexToChange] = newValue;
    // Re-sort the array after update
    updatedFrequencies.sort((a, b) => b - a);
    setFrequencies(updatedFrequencies);
  };

  const handleDeleteClick = (day: number) => {
    setFrequencyToDelete(day);
    setDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
    setFrequencyToDelete(null);
  };

  const confirmDeleteFrequency = () => {
    if (frequencyToDelete !== null) {
      setFrequencies(frequencies.filter((day) => day !== frequencyToDelete));
    }
    handleCloseDeleteModal();
  };

  return (
    <>
      <Card className="points_exp_outer-wrapper">
        <Card className="points_exp_wrapper">
          <Box className="points_exp_wrapper-header">
            <Typography variant="h6" component="div">
              Points Expiry Management
            </Typography>
          </Box>

          <CardContent>
            <Box className="points_exp_config-row">
              <Typography>Notify before expiry</Typography>
              <Switch
                focusVisibleClassName=".Mui-focusVisible"
                disableRipple
                classes={{
                  root: 'points_exp_custom-switch-root',
                  switchBase: 'points_exp_custom-switch-base',
                  thumb: 'points_exp_custom-switch-thumb',
                  track: 'points_exp_custom-switch-track',
                  checked: 'Mui-checked',
                }}
                checked={notifyEnabled}
                onChange={handleToggle}
              />
            </Box>

            <Box className="points_exp_frequency-section">
              <Box className="points_exp_frequency-row-main">
                <Typography className="points_exp_frequency-label">
                  Notification Frequency
                </Typography>

                <Box className="points_exp_frequency-controls">
                  <Box className="points_exp_frequency-list">
                    {frequencies.map((day, index) => (
                      <Box className="points_exp_frequency-item" key={day}>
                        <FormControl variant="outlined" size="small">
                          <Select
                            value={day}
                            className="points_exp_days-select"
                            onChange={(event) => handleFrequencyChange(index, event.target.value as number)}
                          >
                            {dayOptions.map((option) => (
                              <MenuItem
                                key={option}
                                value={option}
                                // Disable if it's in frequencies AND it's not the current day
                                disabled={frequencies.includes(option) && option !== day}
                              >
                                {option} Days
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        <IconButton
                          aria-label="delete"
                          onClick={() => handleDeleteClick(day)}
                          className="points_exp_delete-btn"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>

                  <Box className="points_exp_add-button-wrapper">
                    <Button
                      variant="contained"
                      className="points_exp_add-button"
                      onClick={handleOpenModal}
                    >
                      +  Add
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Card>

      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        PaperProps={{ className: 'points_exp_frequency-modal' }}
      >
        <DialogTitle className="points_exp_modal-header">
          Notification Frequency
          <IconButton aria-label="close" onClick={handleCloseModal}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent className="points_exp_modal-content">
          <FormControl fullWidth variant="outlined">
            <Select
              value={newDay}
              onChange={handleDayChange}
              displayEmpty
              className="points_exp_modal-select"
            >
              <MenuItem value="" disabled>
                Select Days
              </MenuItem>
              {dayOptions.map((option) => (
                <MenuItem
                  key={option}
                  value={option}
                  disabled={frequencies.includes(option)}
                >
                  {option} Days
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions className="points_exp_modal-actions">
          <Button
            onClick={handleSaveFrequency}
            variant="contained"
            className="points_exp_save-button"
            disabled={!newDay}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <DeleteConfirmationModal
        open={deleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={confirmDeleteFrequency}
      />
    </>
  );
};

const DeleteConfirmationModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ open, onClose, onConfirm }) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{ timeout: 500 }}
    >
      <Fade in={open}>
        <Box className="points_exp_delete-modal-container">
          <Card className="points_exp_delete-modal-card">
            <Box className="points_exp_delete-modal-header">
              <Typography
                variant="h6"
                className="points_exp_delete-modal-title"
              >
                Confirm Deletion
              </Typography>
              <IconButton onClick={onClose}>
                <CloseIcon />
              </IconButton>
            </Box>
            <CardContent>
              <Typography>
                Are you sure you want to delete this item?
              </Typography>
            </CardContent>
            <Box className="points_exp_delete-modal-footer">
              <Button variant="outlined" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="contained" color="error" onClick={onConfirm}>
                Delete
              </Button>
            </Box>
          </Card>
        </Box>
      </Fade>
    </Modal>
  );
};

export default PointsExpiryManagement;