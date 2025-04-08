import React, { useState } from "react";
import { Box, Tabs, Tab } from "@mui/material";
import "./Settings.scss";
import PrePaymentSettings from "./PrePaymentSettings/PrePaymentSettings";

const AdminSettings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  return (
    <Box className="settings-container">
      {/* Tabs */}
      <Tabs
        value={tabValue}
        onChange={(_, newValue) => setTabValue(newValue)}
        className="settings-tabs"
      >
        <Tab label="Pre-Payment" className="tab" />
        <Tab label="Post-Payment" className="tab" />
      </Tabs>

      <Box className="settings-content">
        {tabValue === 0 && <PrePaymentSettings />}
      </Box>
    </Box>
  );
};

export default AdminSettings;
