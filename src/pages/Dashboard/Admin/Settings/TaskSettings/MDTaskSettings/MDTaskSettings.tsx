import React from "react";
import { Box } from "@mui/material"; 
import ServiceManagement from "./ServiceManagement/ServiceManagement";
import SlaRuleCardMd from "./SlaRuleCardMd/SlaRuleCardMd";
import NotificationCardMd from "./NotificationCardMd/NotificationCardMd";

import "./MDTaskSettings.scss";
import MdFeedbackCard from "./MdFeedbackCard/MdFeedbackCard";
import MdRatingCard from "./MdRatingCard/MdRatingCard";

interface MDTaskSettingsProps {
  branchId: number;
}

const MDTaskSettings: React.FC<MDTaskSettingsProps> = ({ branchId }) => {
  return (
    <Box className="md-task-settings">
  
      <Box className="top-section">
        <ServiceManagement />
      </Box>

      <Box className="grid-section">
        <Box className="grid-card">
          <SlaRuleCardMd />
        </Box>
        <Box className="grid-card">
          <NotificationCardMd />
        </Box>
        <Box className="grid-card">
          <MdFeedbackCard />
        </Box>
        <Box className="grid-card">
          <MdRatingCard />
        </Box>
      </Box>
    </Box>
  );
};

export default MDTaskSettings;
