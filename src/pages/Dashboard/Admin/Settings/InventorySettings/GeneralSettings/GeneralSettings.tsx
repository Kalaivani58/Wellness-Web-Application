import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Select,
  MenuItem,
  SelectChangeEvent,
  // Button,
} from "@mui/material";
import "./GeneralSettings.scss";
import {
  InventorySettingsPayload,
  InventorySettingsData,
} from "../InventorySettings";
// import { Check as CheckIcon } from "@mui/icons-material";

interface GeneralSettingsProps {
  settings: InventorySettingsData["discrepancyHandling"] | undefined;
  onSave: (data: Partial<InventorySettingsPayload>) => void;
}

const GeneralSettings: React.FC<GeneralSettingsProps> = ({
  settings,
  // onSave,
}) => {
  const [responsibleRole, setResponsibleRole] = useState("admin");

  useEffect(() => {
    if (settings?.assignDefaultRole) {
      setResponsibleRole(settings.assignDefaultRole);
    }
  }, [settings]);

  const handleRoleChange = (event: SelectChangeEvent) => {
    setResponsibleRole(event.target.value as string);
  };


  //might be needed later
  // const handleSaveClick = () => {
  //   onSave({
  //     discrepencyRole: responsibleRole,
  //   });
  // };  

  return (
    <Card className="general-settings-card">
      <Typography variant="h6" className="main-title">
        General Settings
      </Typography>

      <Box className="settings-content-wrapper">
        <Box className="settings-inner-card">
          <Box className="card-header">
            <Typography variant="subtitle1" className="card-header-title">
              Discrepancy Handling
            </Typography>
          </Box>
          <Box className="card-body right-card-body">
            <Typography variant="body1">
              Assign Default Responsible Role
            </Typography>
            <Select
              value={responsibleRole}
              onChange={handleRoleChange}
              size="small"
              className="role-select"
            >
              <MenuItem value="admin">Admin</MenuItem>
              {/* might be needed later */}
              {/* <MenuItem value="manager">Manager</MenuItem>
              <MenuItem value="md">Md</MenuItem> */} 
            </Select>
          </Box>
        </Box>
      </Box>
      <Box className="card-save-button-container">
        {/* might be needed later */}
        {/* <Button
          variant="contained"
          className="save-settings-button"
          onClick={handleSaveClick}
          startIcon={<CheckIcon />}
        >
          Save
        </Button> */}
      </Box>
    </Card>
  );
};

export default GeneralSettings;
