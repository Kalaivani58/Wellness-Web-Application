import React from 'react'

import ClassManagementConsole from './ClassManagementConsole/ClassManagementConsole';
import TrialSettingsCard from './TrialSettingsCard/TrialSettingsCard';
import ConfigurationCard from './ConfigurationCard/ConfigurationCard';
import { Box } from '@mui/material';
import './AdminBooking.scss';
import RescheduleSettingsCard from './RescheduleSettingsCard/RescheduleSettingsCard';



const AdminBooking: React.FC = () => {
  return (
    <>
  
      <ClassManagementConsole />
      
    
      <Box className="settings-row">
        <Box className="settings-col">
          <TrialSettingsCard />
        </Box>
        <Box className="settings-col">
          <ConfigurationCard />
        </Box>
      </Box>
      

      <Box className="settings-row">
        <Box className="settings-col">
          <RescheduleSettingsCard/>
        </Box>
        <Box className="settings-col">
      
        </Box>
      </Box>

    </>
  )
}

export default AdminBooking