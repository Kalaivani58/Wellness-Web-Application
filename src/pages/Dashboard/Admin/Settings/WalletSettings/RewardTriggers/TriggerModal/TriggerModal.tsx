import React, { useState, useEffect } from 'react';
import {
  Modal,
  Card,
  Typography,
  Box,
  IconButton,
  TextField,
  Select,
  MenuItem,
  Switch,
  Button,
  FormControl,
  FormHelperText
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import './TriggerModal.scss';

export interface Trigger {
  id: number | null;
  name: string;
  type: string;
  points: number | string;
  active: boolean;
  cap: number | string;
  expiry: string;
}

interface TriggerModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (trigger: Trigger) => void;
  mode: 'add' | 'edit';
  triggerData: Trigger | null;
}

const initialFormState: Trigger = {
  id: null,
  name: '',
  type: '',
  points: '',
  active: true,
  cap: '',
  expiry: ''
};

const TriggerModal: React.FC<TriggerModalProps> = ({ open, onClose, onSave, mode, triggerData }) => {
  const [formData, setFormData] = useState<Trigger>(initialFormState);
  const [errors, setErrors] = useState<Partial<Record<keyof Trigger, string>>>({});

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && triggerData) {
        setFormData(triggerData);
      } else {
        setFormData(initialFormState);
      }

      setErrors({});
    }
  }, [triggerData, mode, open]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name as string]: value }));
    if (errors[name as keyof Trigger]) {
      setErrors(prev => ({ ...prev, [name as keyof Trigger]: undefined }));
    }
  };

  const handleSwitchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, active: event.target.checked }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof Trigger, string>> = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.type) newErrors.type = "Trigger Type is required";
    if (!formData.points) newErrors.points = "Points are required";
    if (Number(formData.points) < 0) newErrors.points = "Points cannot be negative";
    if (!formData.cap) newErrors.cap = "Cap is required";
    if (Number(formData.cap) < 0) newErrors.cap = "Cap cannot be negative";
    if (!formData.expiry.trim()) newErrors.expiry = "Expiry is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData);
    }
  };

  return (
    <Modal open={open} onClose={onClose} className="trigger-modal">
      <Box className="tri-modal-container">
        <Card className="tri-modal-card">
          <Box className="tri-modal-header">
            <Typography variant="h6" className="tri-modal-title">
              {mode === 'add' ? 'Add Reward Trigger' : 'Edit Reward Trigger'}
            </Typography>
            <IconButton onClick={onClose}><CloseIcon /></IconButton>
          </Box>
          <Box className="tri-modal-card-content">
            <Card className="tri-inner-card">
              <Box className="tri-vendor-table-card">
                <table className="tri-vendor-modal-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Trigger Type</th>
                      <th>Points</th>
                      <th>Active</th>
                      <th>Cap</th>
                      <th>Expiry</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <TextField
                          required
                          variant="outlined"
                          size="small"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Text"
                          fullWidth
                          error={!!errors.name}
                          helperText={errors.name}
                        />
                      </td>
                      <td>
                        <FormControl fullWidth size="small" required error={!!errors.type}>
                          <Select
                            name="type"
                            value={formData.type}
                            onChange={handleChange as any}
                            displayEmpty
                          >
                            <MenuItem value="" disabled>
                              Select
                            </MenuItem>
                            <MenuItem value="Activity">Activity</MenuItem>
                            <MenuItem value="Referral">Referral</MenuItem>
                            <MenuItem value="Purchase">Purchase</MenuItem>
                          </Select>
                          {errors.type && <FormHelperText>{errors.type}</FormHelperText>}
                        </FormControl>
                      </td>
                      <td>
                        <TextField
                          required
                          type="number"
                          variant="outlined"
                          size="small"
                          name="points"
                          value={formData.points}
                          onChange={handleChange}
                          placeholder="Number"
                          fullWidth
                          error={!!errors.points}
                          helperText={errors.points}
                        />
                      </td>
                      <td>
                        <Switch
                          disableRipple
                          classes={{
                            root: 'custom-switch-root',
                            switchBase: 'custom-switch-base',
                            thumb: 'custom-switch-thumb',
                            track: 'custom-switch-track',
                            checked: 'Mui-checked',
                          }}
                          checked={formData.active}
                          onChange={handleSwitchChange}
                        />
                      </td>
                      <td>
                        <TextField
                          required
                          type="number"
                          variant="outlined"
                          size="small"
                          name="cap"
                          value={formData.cap}
                          onChange={handleChange}
                          placeholder="Number"
                          fullWidth
                          error={!!errors.cap}
                          helperText={errors.cap}
                        />
                      </td>
                      <td>
                        <TextField
                          required
                          variant="outlined"
                          size="small"
                          name="expiry"
                          value={formData.expiry}
                          onChange={handleChange}
                          placeholder="e.g., 90 days"
                          fullWidth
                          error={!!errors.expiry}
                          helperText={errors.expiry}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            </Card>
          </Box>
          <Box className="tri-modal-footer-pro">
            <Button variant="outlined" className="tri-cancel-btn" onClick={onClose}>Cancel</Button>
            <Button variant="contained" className="tri-save-btn" startIcon={<CheckIcon />} onClick={handleSave}>Save</Button>
          </Box>
        </Card>
      </Box>
    </Modal>
  );
};

export default TriggerModal;