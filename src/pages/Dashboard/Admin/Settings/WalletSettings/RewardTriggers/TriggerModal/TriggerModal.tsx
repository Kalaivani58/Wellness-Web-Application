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
  FormHelperText,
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
};

const TriggerModal: React.FC<TriggerModalProps> = ({
  open,
  onClose,
  onSave,
  mode,
  triggerData,
}) => {
  const [formData, setFormData] = useState<Trigger>(initialFormState);
  const [errors, setErrors] = useState<Partial<Record<keyof Trigger, string>>>(
    {}
  );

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

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | { name?: string; value: unknown }
    >
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name as string]: value }));
    if (errors[name as keyof Trigger]) {
      setErrors((prev) => ({ ...prev, [name as keyof Trigger]: undefined }));
    }
  };

  const handleSwitchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, active: event.target.checked }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof Trigger, string>> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.type) newErrors.type = 'Trigger Type is required';
    if (!formData.points) newErrors.points = 'Points are required';
    if (Number(formData.points) < 0)
      newErrors.points = 'Points cannot be negative';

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
              Reward Triggers
            </Typography>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Box className="tri-modal-card-content">
            <Card className="tri-inner-card">
              <Box className="tri-vendor-table-card">
                <table className="tri-vendor-modal-table">
                  <thead className="tri-vendor-modal-table__head">
                    <tr className="tri-vendor-modal-table__row">
                      <th className="tri-vendor-modal-table__cell tri-vendor-modal-table__cell--header">
                        Trigger Type
                      </th>
                      <th className="tri-vendor-modal-table__cell tri-vendor-modal-table__cell--header">
                        Name
                      </th>
                      <th className="tri-vendor-modal-table__cell tri-vendor-modal-table__cell--header">
                        Points
                      </th>
                      <th className="tri-vendor-modal-table__cell tri-vendor-modal-table__cell--header">
                        Active
                      </th>
                    </tr>
                  </thead>
                  <tbody className="tri-vendor-modal-table__body">
                    <tr className="tri-vendor-modal-table__row">
                      <td className="tri-vendor-modal-table__cell">
                        <FormControl
                          fullWidth
                          size="small"
                          required
                          error={!!errors.type}
                        >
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
                          {errors.type && (
                            <FormHelperText>{errors.type}</FormHelperText>
                          )}
                        </FormControl>
                      </td>
                      <td className="tri-vendor-modal-table__cell">
                        <FormControl
                          fullWidth
                          size="small"
                          required
                          error={!!errors.name}
                        >
                          <Select
                            name="name"
                            value={formData.name}
                            onChange={handleChange as any}
                            displayEmpty
                          >
                            <MenuItem value="" disabled>
                              Select
                            </MenuItem>
                            <MenuItem value="First Class">First Class</MenuItem>
                            <MenuItem value="PT Referral">PT Referral</MenuItem>
                            <MenuItem value="Attendance">Attendance</MenuItem>
                          </Select>
                          {errors.name && (
                            <FormHelperText>{errors.name}</FormHelperText>
                          )}
                        </FormControl>
                      </td>
                      <td className="tri-vendor-modal-table__cell">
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
                      <td className="tri-vendor-modal-table__cell">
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
                    </tr>
                  </tbody>
                </table>
              </Box>

              <Box className="tri-modal-footer-pro">
                <Button
                  variant="outlined"
                  className="tri-cancel-btn"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  className="tri-save-btn"
                  startIcon={<CheckIcon />}
                  onClick={handleSave}
                >
                  Save
                </Button>
              </Box>
            </Card>
          </Box>
        </Card>
      </Box>
    </Modal>
  );
};

export default TriggerModal;