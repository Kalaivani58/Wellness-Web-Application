import React from "react";
import { Box } from "@mui/material"; 

import NotificationsCard from "./NotificationsCard/NotificationsCard";
import SlaRulesCard from "./SlaRulesCard/SlaRulesCard";
import './AdminTaskSettings.scss'; 

interface AdminTaskSettingsProps {
  branchId: number;
}

const AdminTaskSettings: React.FC<AdminTaskSettingsProps> = () => {
  return (
    <Box className="admin-task-settings-container">

      

      <Box className="cards-row-container">
        <Box className="card-item">
          <SlaRulesCard />
        </Box>
        <Box className="card-item">
          <NotificationsCard />
        </Box>
      </Box>
    </Box>
  );
};

export default AdminTaskSettings;