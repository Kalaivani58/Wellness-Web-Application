import React from "react";
import SurveyBuilder from "./SurveyBuilder/SurveyBuilder";
import SurveyConsole from "./SurveyConsole/SurveyConsole";
import { Box } from "@mui/material";

interface SurveySettingsProps {
  branchId: number;
}


const SurveySettings: React.FC<SurveySettingsProps> = ({}) => {
  return (
    <Box>
      <SurveyBuilder/>
      <SurveyConsole/>
    </Box>
  )
};

export default SurveySettings;
