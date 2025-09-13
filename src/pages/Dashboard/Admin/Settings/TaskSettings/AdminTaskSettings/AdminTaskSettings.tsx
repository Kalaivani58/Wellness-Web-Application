import React from "react";
import { Box } from "@mui/material"; 
import TaskSourceMappingTable from "./TaskSourceMappingTable/TaskSourceMappingTable";
import NotificationsCard from "./NotificationsCard/NotificationsCard";
import SlaRulesCard from "./SlaRulesCard/SlaRulesCard";
import './AdminTaskSettings.scss'; // Import the new SCSS file

interface AdminTaskSettingsProps {
  branchId: number;
}

const AdminTaskSettings: React.FC<AdminTaskSettingsProps> = ({ branchId }) => {
  return (
    <Box className="admin-task-settings-container">
      <TaskSourceMappingTable />
      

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