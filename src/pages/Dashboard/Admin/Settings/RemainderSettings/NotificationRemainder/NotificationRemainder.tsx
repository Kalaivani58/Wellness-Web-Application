import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import './NotificationRemainder.scss';

interface NotificationSettings {
  taskCreation: { inApp: boolean; email: boolean };
  statusChange: { inApp: boolean; email: boolean };
  escalation: { inApp: boolean; email: boolean };
}

const NotificationRemainder: React.FC = () => {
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
    <Card className="notifications-card-container-NotificationRemainder">
      <Box className="notifications-inner-card-NotificationRemainder">
        <Box className="notifications-header-NotificationRemainder">
          <Typography className="header-title-NotificationRemainder">Notifications</Typography>
        </Box>

        <Box className="notifications-body-NotificationRemainder">
          <Box className="notification-row-NotificationRemainder">
            <Typography className="row-label-NotificationRemainder">On Task Creation</Typography>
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

          <Box className="notification-row-NotificationRemainder">
            <Typography className="row-label-NotificationRemainder">On Status Change</Typography>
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

          <Box className="notification-row-NotificationRemainder">
            <Typography className="row-label-NotificationRemainder">On Escalation</Typography>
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
    </Card>
  );
};

export default NotificationRemainder;