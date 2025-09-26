import React from "react";
import SurveyOverviewCard from "./SurveyOverviewCard/SurveyOverviewCard";
import SurveyTrendCard from "./SurveyTrendCard/SurveyTrendCard";
import { Box } from "@mui/material";
import ConfidenceLevelCard from "./ConfidenceLevelCard/ConfidenceLevelCard";
import SurveyTable from "./SurveyTable/SurveyTable";
import "./SurveyManagement.scss";
interface SurveyManagementProps {
  branchId: number; // Corrected: lowercase 'n' for the type
}
const SurveyManagement: React.FC<SurveyManagementProps> = ({branchId}) => {
  return (
    <Box className="survey-management-container">
      <SurveyOverviewCard branchId={branchId}/>
      <SurveyTrendCard branchId={branchId}/>
      <ConfidenceLevelCard branchId={branchId}/>
      <SurveyTable branchId={branchId}/>
    </Box>
  );
};

export default SurveyManagement;