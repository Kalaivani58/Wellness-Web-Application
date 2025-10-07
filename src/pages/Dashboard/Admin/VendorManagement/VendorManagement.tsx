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
import PromotionalManagement from "./PromotionalManagement/PromotionalManagement";
import OperationalManagement from "./OperationalManagement/OperationalManagement";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import "./VendorManagement.scss";

import DashboardVendor from "./DashboardVendor/DashboardVendor";

interface Branch {
  branch_id: number;
  name: string;
}

const VendorManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"promotional" | "operational" | "dashboard">(
    "promotional"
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
  }, []);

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
    <Box className="vendor-management">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="header">
        <Box className="header-left">
          <Typography className="title">Vendor Management</Typography>
          <Typography variant="subtitle2" className="today-date">
            {today}
          </Typography>
        </Box>

        <Box className="branch-selector-container">
          <Typography className="branch-label">Branches</Typography>
          <FormControl className="branch-selector">
            <Select
              value={branchId ?? ""}
              onChange={(event: SelectChangeEvent<number>) =>
                setBranchId(Number(event.target.value))
              }
              displayEmpty
              IconComponent={ExpandMore}
              className="branch-dropdown"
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

      <Box className="tab-navigation">
        <button
          className={`tab ${activeTab === "promotional" ? "active" : ""}`}
          onClick={() => setActiveTab("promotional")}
        >
          Promotional Management
        </button>
        <button
          className={`tab ${activeTab === "operational" ? "active" : ""}`}
          onClick={() => setActiveTab("operational")}
        >
          Operational Management
        </button>
          <button
          className={`tab ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          Dashboard 
        </button>
      </Box>

      <Box className="tab-content">
        {activeTab === "promotional" && branchId !== null && (
          <PromotionalManagement branchId={branchId} />
        )}
        {activeTab === "operational" && branchId !== null && (
          <OperationalManagement branchId={branchId} />
        )}
          {activeTab === "dashboard" && branchId !== null && (
          <DashboardVendor branchId={Number(branchId)} />
        )}
      </Box>
    </Box>
  );
};

export default VendorManagement;
