import React from 'react'
import ClassBuilder from './ClassBuilder/ClassBuilder';
import ClassManagementConsole from './ClassManagementConsole/ClassManagementConsole';
import TrialSettingsCard from './TrialSettingsCard/TrialSettingsCard';
import ConfigurationCard from './ConfigurationCard/ConfigurationCard';
import { Box } from '@mui/material';
import './BookingSettings.scss';



const BookingSettings: React.FC = () => {
  return (
    <>
      <ClassBuilder />
      <ClassManagementConsole />

 
      <Box className="settings-row">
        <Box className="settings-col">
          <TrialSettingsCard />
        </Box>
        <Box className="settings-col">
          <ConfigurationCard />
        </Box>
      </Box>
    </>
  )
}

export default BookingSettings
