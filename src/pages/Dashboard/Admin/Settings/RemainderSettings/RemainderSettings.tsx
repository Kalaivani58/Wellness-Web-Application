import React from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import ServiceTypeCard from "./ServiceTypeCard/ServiceTypeCard";
import ReminderBuilder from "./ReminderBuilder/ReminderBuilder";
import RecurringSettings from "./RecurringSettings/RecurringSettings";
import ReminderThresholds from "./ReminderThresholds/ReminderThresholds";
import NotificationRemainder from "./NotificationRemainder/NotificationRemainder";
import ReminderConsole from "./ReminderConsole/ReminderConsole";
import './RemainderSettings.scss';

const RemainderSettings: React.FC<{ branchId: number }> = ({ branchId }) => {
  return (
    <Box className="reminder-settings-page">

      <Box className="settings-section">
        <ServiceTypeCard  />
      </Box>
      

      <Box className="settings-section">
        <ReminderBuilder />
      </Box>

      <Grid container spacing={3} className="settings-grid">

        <Grid item xs={12} lg={6}>
          <RecurringSettings />
        </Grid>
    
        <Grid item xs={12} lg={6}>
          <Box className="right-column-stack">
            <ReminderThresholds />
            <NotificationRemainder />
          </Box>
        </Grid>
      </Grid>
      

      <Box className="settings-section">
        <ReminderConsole />
      </Box>
    </Box>
  );
};

export default RemainderSettings;