import React from "react";
import ReminderAnalytics from "./ReminderAnalytics/ReminderAnalytics";
import ReminderTypeSplit from "./ReminderTypeSplit/ReminderTypeSplit";
import { Box } from "@mui/material";
import ServiceWiseTriggerVolume from "./ServiceWiseTriggerVolume/ServiceWiseTriggerVolume";
import './RemainderDashboard.scss';
import ActionRateOverTime from "./ActionRateOverTime/ActionRateOverTime";
import ReminderFatigueCard from "./ReminderFatigueCard/ReminderFatigueCard";
interface RemainderDashboardProps{
  branchId:Number
}
const RemainderDashboard: React.FC<RemainderDashboardProps> = ({branchId}) => {
  return (
    <Box className="remainder-dashboard-wrapper">
 
      <Box className="remainder-dashboard-row top-row">
        <ReminderAnalytics branchId={branchId}/>
        <ReminderTypeSplit branchId={branchId}/>
        <ServiceWiseTriggerVolume branchId={branchId}/>
      </Box>


      <Box className="remainder-dashboard-row bottom-row">
        <ActionRateOverTime branchId={branchId}/>
        <ReminderFatigueCard branchId={branchId}/>
      </Box>
    </Box>
  );
};

export default RemainderDashboard;
