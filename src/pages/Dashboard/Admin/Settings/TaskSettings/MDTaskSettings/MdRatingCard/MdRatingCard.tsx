import React from "react";
import { Card, Box, Typography, Switch } from "@mui/material";
import "./MdRatingCard.scss";

const MdRatingCard: React.FC = () => {
  return (
    <Card className="md-rating-card">
      <Box className="inner-card">
 
        <Box className="card-header">
          <Typography className="header-title">
            Task Closure and MD Rating
          </Typography>
        </Box>

        <Box className="card-body">
          <Box className="card-row">
            <Typography className="row-label">
              After Task Closed, Visible in MD Review Table
            </Typography>
            <Switch defaultChecked className="green-switch" />
          </Box>

          <Box className="card-row">
            <Typography className="row-label">Enable MD Rating</Typography>
            <Switch defaultChecked className="green-switch" />
          </Box>

          <Box className="card-row">
            <Typography className="row-label">
              Store Rating to KPI Dashboard
            </Typography>
            <Switch defaultChecked className="green-switch" />
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default MdRatingCard;
