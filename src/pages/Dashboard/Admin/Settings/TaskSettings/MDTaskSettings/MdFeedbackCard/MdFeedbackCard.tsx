import React, { useState } from "react";
import { Card, Box, Typography, Switch, Checkbox, FormControlLabel } from "@mui/material";
import "./MdFeedbackCard.scss";

const MdFeedbackCard: React.FC = () => {
  const [feedbackStages, setFeedbackStages] = useState({
    open: true,
    inProgress: true,
  });

  const handleStageChange = (stage: "open" | "inProgress") => {
    setFeedbackStages((prev) => ({ ...prev, [stage]: !prev[stage] }));
  };

  return (
    <Card className="md-feedback-card">
      <Box className="md-inner-card">

        <Box className="md-header">
          <Typography className="header-title">MD Feedback Rules</Typography>
        </Box>


        <Box className="md-body">

          <Box className="md-row">
            <Typography className="row-label">Allow MD Feedback During</Typography>
            <Box className="row-controls">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={feedbackStages.open}
                    onChange={() => handleStageChange("open")}
                    className="green-checkbox"
                  />
                }
                label="Open"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={feedbackStages.inProgress}
                    onChange={() => handleStageChange("inProgress")}
                    className="green-checkbox"
                  />
                }
                label="In Progress"
              />
            </Box>
          </Box>

          <Box className="md-row">
            <Typography className="row-label">When MD Adds Feedback</Typography>
            <Box className="row-controls">
              <Typography className="row-subtext">Auto-create Sub-task</Typography>
              <Switch defaultChecked />
            </Box>
          </Box>

          <Box className="md-row">
            <Typography className="row-label">Sub-task Workflow</Typography>
            <Box className="row-controls">
              <Typography className="row-subtext">Inherit Parent SLA</Typography>
              <Switch defaultChecked />
            </Box>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default MdFeedbackCard;
