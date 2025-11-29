import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Switch,
  Button,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import './RewardTriggers.scss';
import TriggerModal, { Trigger } from './TriggerModal/TriggerModal';
import ConfirmationModal from './ConfirmationModal/ConfirmationModal';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

const initialTriggers: Omit<Trigger, 'id'>[] = [
  { name: 'First Class', type: 'Activity', points: 50, active: true },
  { name: 'PT Referral', type: 'Referral', points: 100, active: true },
];

const startingTriggers = initialTriggers.map((t, i) => ({ ...t, id: i + 1 }));

const RewardTriggers = () => {
  const [triggers, setTriggers] = useState<Trigger[]>(startingTriggers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [currentTarget, setCurrentTarget] = useState<Trigger | null>(null);

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<
    'error' | 'warning' | 'info' | 'success'
  >('success');

  const showAlert = (
    message: string,
    severity: 'error' | 'warning' | 'info' | 'success'
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleToggleActive = (id: number) => {
    setTriggers(
      triggers.map((trigger) =>
        trigger.id === id ? { ...trigger, active: !trigger.active } : trigger
      )
    );
    showAlert('Trigger status updated!', 'success');
  };

  const handleCloseModals = () => {
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setCurrentTarget(null);
  };

  const handleOpenAddModal = () => {
    setModalMode('add');
    setCurrentTarget(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (trigger: Trigger) => {
    setModalMode('edit');
    setCurrentTarget(trigger);
    setIsModalOpen(true);
  };

  const handleSaveTrigger = (formData: Trigger) => {
    if (modalMode === 'add') {
      const newTrigger = { ...formData, id: new Date().getTime() };
      setTriggers([...triggers, newTrigger]);
      showAlert('Trigger added successfully!', 'success');
    } else {
      setTriggers(triggers.map((t) => (t.id === formData.id ? formData : t)));
      showAlert('Trigger updated successfully!', 'success');
    }
    handleCloseModals();
  };

  const handleDeleteConfirm = () => {
    if (currentTarget) {
      setTriggers(triggers.filter((t) => t.id !== currentTarget.id));
      showAlert('Trigger deleted successfully!', 'success');
    }
    handleCloseModals();
  };

  const tableHeaders = ['Trigger Type', 'Name', 'Points', 'Active', 'Action'];

  return (
    <Card className="reward-triggers-wrapper">
      <CardContent>
        <CustomAlert
          message={alertMessage}
          severity={alertSeverity}
          isVisible={isAlertVisible}
          onClose={() => setIsAlertVisible(false)}
        />

        <Box className="reward-wrapper-header">
          <Typography variant="h6" component="div">
            Reward Triggers
          </Typography>
        </Box>

        <Card className="reward-table-card">
          <Box className="reward-table-header">
            {tableHeaders.map((header) => (
              <Typography key={header} className="reward-header-cell">
                {header}
              </Typography>
            ))}
          </Box>
          <Box className="reward-table-scroll-container">
            <table className="reward-triggers-table">
              <tbody className="reward-triggers-table__body">
                {triggers.map((trigger) => (
                  <tr key={trigger.id} className="reward-triggers-table__row">
                    <td className="reward-triggers-table__cell">
                      {trigger.type}
                    </td>
                    <td className="reward-triggers-table__cell">
                      {trigger.name}
                    </td>
                    <td className="reward-triggers-table__cell">
                      {trigger.points}
                    </td>
                    <td className="reward-triggers-table__cell">
                      <Switch
                        disableRipple
                        classes={{
                          root: 'custom-switch-root',
                          switchBase: 'custom-switch-base',
                          thumb: 'custom-switch-thumb',
                          track: 'custom-switch-track',
                          checked: 'Mui-checked',
                        }}
                        checked={trigger.active}
                        onChange={() => handleToggleActive(trigger.id!)}
                      />
                    </td>
                    <td className="reward-triggers-table__cell">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenEditModal(trigger)}
                      >
                        <EditIcon />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        </Card>

        <Box className="reward-card-footer">
          <Button
            className="reward-add-button"
            startIcon={<AddIcon />}
            onClick={handleOpenAddModal}
          >
            Add
          </Button>
        </Box>
      </CardContent>
      <TriggerModal
        open={isModalOpen}
        onClose={handleCloseModals}
        onSave={handleSaveTrigger}
        mode={modalMode}
        triggerData={currentTarget}
      />
      <ConfirmationModal
        open={isDeleteModalOpen}
        onClose={handleCloseModals}
        onConfirm={handleDeleteConfirm}
        title="Delete Trigger"
        message="Are you sure you want to delete this reward trigger?"
      />
    </Card>
  );
};

export default RewardTriggers;