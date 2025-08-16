import React, { useState, useEffect } from "react";
import {
  Box,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Typography
} from "@mui/material";
import { ExpandMore } from "@mui/icons-material";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import PromotionalInventory from "./PromotionalInventory/PromotionalInventory";
import OperationalInventory from "./OperationalInventory/OperationalInventory";
import "./InventoryManagement.scss";

interface Branch {
  branch_id: number;
  name: string;
}

const InventoryManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"promotional" | "operational">(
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

  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric"
  });

  return (
    <Box className="inventory-management">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="header">
        <Box className="header-left">
          <Typography className="title">Inventory Management</Typography>
          <Typography className="date">{currentDate}</Typography>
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
          Promotional Inventory Management
        </button>
        <button
          className={`tab ${activeTab === "operational" ? "active" : ""}`}
          onClick={() => setActiveTab("operational")}
        >
          Operational Inventory Management
        </button>
      </Box>

      <Box className="tab-content">
        {activeTab === "promotional" && branchId !== null && (
          <PromotionalInventory branchId={branchId} />
        )}
        {activeTab === "operational" && branchId !== null && (
          <OperationalInventory branchId={branchId} />
        )}
      </Box>
    </Box>
  );
};

export default InventoryManagement;