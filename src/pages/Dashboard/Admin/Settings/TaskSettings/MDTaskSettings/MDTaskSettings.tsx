import React from "react";
import { Box } from "@mui/material";

import SlaRuleCardMd from "./SlaRuleCardMd/SlaRuleCardMd";
import NotificationCardMd from "./NotificationCardMd/NotificationCardMd";

import "./MDTaskSettings.scss";

import MdSubTaskRulesCard from "./MdSubTaskRulesCard/MdSubTaskRulesCard";


interface MDTaskSettingsProps {
  branchId: number;
}

const MDTaskSettings: React.FC<MDTaskSettingsProps> = () => {
  return (
    <Box className="md-task-settings">



      <Box className="grid-section">
        <Box className="grid-card">
          <SlaRuleCardMd />
        </Box>
        <Box className="grid-card">
          <NotificationCardMd />
        </Box>
        <Box className="grid-card">
          <MdSubTaskRulesCard />
        </Box>

      </Box>
    </Box>
  );
};

export default MDTaskSettings;
