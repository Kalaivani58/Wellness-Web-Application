import React from "react";
import ReminderAnalytics from "./ReminderAnalytics/ReminderAnalytics";
import ReminderTypeSplit from "./ReminderTypeSplit/ReminderTypeSplit";
import { Box } from "@mui/material";
import ServiceWiseTriggerVolume from "./ServiceWiseTriggerVolume/ServiceWiseTriggerVolume";
import './RemainderDashboard.scss';
import ActionRateOverTime from "./ActionRateOverTime/ActionRateOverTime";
import ReminderFatigueCard from "./ReminderFatigueCard/ReminderFatigueCard";

const RemainderDashboard: React.FC = () => {
  return (
    <Box className="remainder-dashboard-wrapper">
 
      <Box className="remainder-dashboard-row top-row">
        <ReminderAnalytics />
        <ReminderTypeSplit />
        <ServiceWiseTriggerVolume />
      </Box>


      <Box className="remainder-dashboard-row bottom-row">
        <ActionRateOverTime />
        <ReminderFatigueCard />
      </Box>
    </Box>
  );
};

export default RemainderDashboard;
