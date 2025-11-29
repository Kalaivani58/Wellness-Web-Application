import React from 'react'

import ClassManagementConsoleMD from './ClassManagementConsoleMD/ClassManagementConsoleMD';
import TrialSettingsCardMD from './TrialSettingsCardMD/TrialSettingsCardMD';
import ConfigurationCardMD from './ConfigurationCardMD/ConfigurationCardMD';
import { Box } from '@mui/material';
import './MDBooking.scss';
import MDReasonList from './MDReasonList/MDReasonList';
import MdRescheduleSettingsCard from './MdRescheduleSettingsCard/MdRescheduleSettingsCard';


const MDBooking: React.FC = () => {
  return (
    <>
      <ClassManagementConsoleMD />
      <MDReasonList/>

      <Box className="settings-rowMD">
        <Box className="settings-colMD">
          <TrialSettingsCardMD />
        </Box>
        <Box className="settings-colMD">
          <ConfigurationCardMD />
        </Box>
      </Box>

      <Box className="settings-rowMD">
        <Box className="settings-colMD">
          <MdRescheduleSettingsCard/>
        </Box>
        <Box className="settings-colMD">
        </Box>
      </Box>
    </>
  )
}

export default MDBooking