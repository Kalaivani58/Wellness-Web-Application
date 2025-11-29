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
import DataStructureTask from "./DataStructureTask/DataStructureTask";
import TasksDashboard from "./TaskDashboard/TaskDashboard";
import "./Tasks.scss";

interface Branch {
  branch_id: number;
  name: string;
}

const Tasks: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"dashboard" | "DataStructureTask">(
    "DataStructureTask"
  );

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
          showAlert(message || "Failed to fetch branches", "error");
        }
      })
      .catch(() => {
        setBranches([]);
        showAlert("Error fetching branches. Please try again.", "error");
      });
  };

  const today = dayjs().format("MMMM D");

  return (
    <Box className="tasks-page-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="tasks-header">
        <Box className="tasks-header-left">
          <Typography className="tasks-title">Task Management</Typography>
          <Typography variant="subtitle2" className="tasks-today-date">
            {today}
          </Typography>
        </Box>

        <Box className="tasks-branch-selector-container">
          <Typography className="tasks-branch-label">Branches</Typography>
          <FormControl className="tasks-branch-selector">
            <Select
              value={branchId ?? ""}
              onChange={(event: SelectChangeEvent<number>) =>
                setBranchId(Number(event.target.value))
              }
              displayEmpty
              IconComponent={ExpandMore}
              className="tasks-branch-dropdown"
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

      <Box className="tasks-tab-navigation">
        <button
          className={`tasks-tab ${activeTab === "DataStructureTask" ? "active" : ""}`}
          onClick={() => setActiveTab("DataStructureTask")}
        >
         Data Structure
        </button>
        <button
          className={`tasks-tab ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          Dashboard
        </button>
      </Box>

      <Box className="tasks-tab-content">
        {activeTab === "DataStructureTask" && branchId !== null && (
          <DataStructureTask branchId={branchId} />
        )}
        {activeTab === "dashboard" && branchId !== null && (
          <TasksDashboard branchId={branchId} />
        )}
      </Box>
    </Box>
  );
};

export default Tasks;
