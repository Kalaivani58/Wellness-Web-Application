import React from "react";
import SurveyOverviewCard from "./SurveyOverviewCard/SurveyOverviewCard";
import SurveyTrendCard from "./SurveyTrendCard/SurveyTrendCard";
import { Box } from "@mui/material";
import ConfidenceLevelCard from "./ConfidenceLevelCard/ConfidenceLevelCard";
import SurveyTable from "./SurveyTable/SurveyTable";
import "./SurveyManagement.scss";

const SurveyManagement: React.FC = () => {
  return (
    <Box className="survey-management-container">
      <SurveyOverviewCard />
      <SurveyTrendCard />
      <ConfidenceLevelCard />
      <SurveyTable />
    </Box>
  );
};

export default SurveyManagement;