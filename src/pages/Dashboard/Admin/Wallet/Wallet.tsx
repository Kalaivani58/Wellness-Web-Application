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
import WalletDashboard from "./WalletDashboard/WalletDashboard";
import WalletDataStructure from "./WalletDataStructure/WalletDataStructure";
import "./Wallet.scss";

interface Branch {
  branch_id: number;
  name: string;
}

const Wallet: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"data structure" | "dashboard">(
    "data structure"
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
    <Box className="wallet-page">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="wallet-header">
        <Box className="wallet-header-left">
          <Typography className="wallet-title">Wallet</Typography>
          <Typography variant="subtitle2" className="wallet-today-date">
            {today}
          </Typography>
        </Box>

        <Box className="wallet-branch-selector-container">
          <Typography className="wallet-branch-label">Branches</Typography>
          <FormControl className="wallet-branch-selector">
            <Select
              value={branchId ?? ""}
              onChange={(event: SelectChangeEvent<number>) =>
                setBranchId(Number(event.target.value))
              }
              displayEmpty
              IconComponent={ExpandMore}
              className="wallet-branch-dropdown"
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

      <Box className="wallet-tab-navigation">

         <button
          className={`tab ${activeTab === "data structure" ? "active" : ""}`}
          onClick={() => setActiveTab("data structure")}
        >
          Data Structure
        </button>

         <button
          className={`tab ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          Dashboard
        </button>
       
       
      </Box>

      <Box className="tab-content">

         {activeTab === "data structure" && branchId !== null && (
          <WalletDataStructure branchId={branchId} />
        )}
        {activeTab === "dashboard" && branchId !== null && (
          <WalletDashboard branchId={branchId} />
        )}
       
      </Box>
    </Box>
  );
};

export default Wallet;