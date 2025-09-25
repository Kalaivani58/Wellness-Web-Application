import React, { useState, useEffect } from "react";
import {
  Box,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Typography,
} from "@mui/material";
import { ExpandMore } from "@mui/icons-material";
import dayjs from "dayjs";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import "./EngagementManagement.scss";
import EngagementDashboard from "./EngagementDashboard/EngagementDashboard";
import EngagementDataStructure from "./EngagementDataStructure/EngagementDataStructure";

interface Branch {
  branch_id: number;
  name: string;
}

const EngagementManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    "EngagementDataStructure" | "EngagementDashboard"
  >("EngagementDataStructure");
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchId, setBranchId] = useState<number | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  useEffect(() => {
    fetchBranches();
  });

  const fetchBranches = (searchQuery: string = "") => {
    const url = `${API.GET_BRANCHES_LIST}?searchQuery=${encodeURIComponent(
      searchQuery
    )}`;

    apiGet(url)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const branchesList = response?.data.branches || [];
          setBranches(branchesList);
          if (branchesList.length > 0) {
            setBranchId(branchesList[0].branch_id);
          }
        } else {
          setBranches([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setBranches([]);
        showAlert("Error fetching branches. Please try again.", "error");
      });
  };

  const today = dayjs().format("MMMM, DD");

  return (
    <Box className="engagement-management-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="engagement-header">
        <Box className="engagement-header-left">
          <Typography className="engagement-title">
            Engagement Management
          </Typography>
          <Typography variant="subtitle2" className="current-date">
            {today}
          </Typography>
        </Box>
        <Box className="engagement-branch-selector-container">
          <Typography className="engagement-branch-label">Branches</Typography>
          <FormControl className="engagement-branch-selector">
            <Select
              value={branchId ?? ""}
              onChange={(event: SelectChangeEvent<number>) =>
                setBranchId(Number(event.target.value))
              }
              displayEmpty
              IconComponent={ExpandMore}
              className="engagement-branch-dropdown"
            >
              {branches.map((branch) => (
                <MenuItem key={branch.branch_id} value={branch.branch_id}>
                  {branch.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      <Box className="engagement-tab-navigation">
        <button
          className={`engagement-tab ${
            activeTab === "EngagementDataStructure" ? "active-tab" : ""
          }`}
          onClick={() => setActiveTab("EngagementDataStructure")}
        >
          Data Structure
        </button>
        <button
          className={`engagement-tab ${
            activeTab === "EngagementDashboard" ? "active-tab" : ""
          }`}
          onClick={() => setActiveTab("EngagementDashboard")}
        >
          Dashboard
        </button>
      </Box>

      <Box className="engagement-tab-content">
        {activeTab === "EngagementDataStructure" && branchId !== null && (
          <EngagementDataStructure branchId={branchId} />
        )}
        {activeTab === "EngagementDashboard" && branchId !== null && (
          <EngagementDashboard branchId={branchId} />
        )}
      </Box>
    </Box>
  );
};

export default EngagementManagement;
