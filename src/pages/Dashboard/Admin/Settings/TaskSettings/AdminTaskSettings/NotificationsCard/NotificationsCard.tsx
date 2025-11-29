import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Checkbox,
  FormControlLabel,
  Button
} from '@mui/material';
import './NotificationsCard.scss';

interface NotificationSettings {
  taskCreation: { inApp: boolean; email: boolean };
  statusChange: { inApp: boolean; email: boolean };
  escalation: { inApp: boolean; email: boolean };
}

const NotificationsCard: React.FC = () => {
  const [settings, setSettings] = useState<NotificationSettings>({
    taskCreation: { inApp: true, email: true },
    statusChange: { inApp: true, email: true },
    escalation: { inApp: true, email: true },
  });

  const handleChange = (category: keyof NotificationSettings, type: 'inApp' | 'email') => (event: React.ChangeEvent<HTMLInputElement>) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [type]: event.target.checked,
      },
    }));
  };

  return (
    <Card className="notifications-card-container">
      <Box className="notifications-inner-card">
        <Box className="notifications-header">
          <Typography className="header-title">Notifications</Typography>
        </Box>

        <Box className="notifications-body">
          <Box className="notification-row">
            <Typography className="row-label">On Task Creation</Typography>
            <Box>
              <FormControlLabel
                control={<Checkbox checked={settings.taskCreation.inApp} onChange={handleChange('taskCreation', 'inApp')} />}
                label="In-App"
              />
              <FormControlLabel
                control={<Checkbox checked={settings.taskCreation.email} onChange={handleChange('taskCreation', 'email')} />}
                label="Email"
              />
            </Box>
          </Box>

          <Box className="notification-row">
            <Typography className="row-label">On Status Change</Typography>
            <Box>
              <FormControlLabel
                control={<Checkbox checked={settings.statusChange.inApp} onChange={handleChange('statusChange', 'inApp')} />}
                label="In-App"
              />
              <FormControlLabel
                control={<Checkbox checked={settings.statusChange.email} onChange={handleChange('statusChange', 'email')} />}
                label="Email"
              />
            </Box>
          </Box>

          <Box className="notification-row">
            <Typography className="row-label">On Escalation</Typography>
            <Box>
              <FormControlLabel
                control={<Checkbox checked={settings.escalation.inApp} onChange={handleChange('escalation', 'inApp')} />}
                label="In-App"
              />
              <FormControlLabel
                control={<Checkbox checked={settings.escalation.email} onChange={handleChange('escalation', 'email')} />}
                label="Email"
              />
            </Box>
          </Box>
        </Box>
      </Box>

      <Box className="notification-footer">
        <Button variant="contained" size="small" className="save-btn">
          Save
        </Button>
      </Box>
    </Card>
  );
};

export default NotificationsCard;