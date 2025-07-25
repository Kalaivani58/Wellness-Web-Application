import React, { useState, useEffect } from "react";
import {
  Box,
  Tabs,
  Tab,
  Autocomplete,
  Typography,
  TextField,
} from "@mui/material";
import "./Settings.scss";
import PrePaymentSettings from "./PrePaymentSettings/PrePaymentSettings";
import LostLeadsSettings from "./LostLeadsSettings/LostLeadsSettings";
import FeedbackSettings from "./FeedbackSettings/FeedbackSettings";
import PlansAndOffersSettings from "./PlansAndOffersSettings/PlansAndOffersSettings";
import OffersSettings from "./OffersSettings/OffersSettings";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";




interface Branch {
  branch_id: number;
  name: string;
}

const AdminSettings: React.FC = () => {
  const [tabValue, setTabValue] = useState(() => {
    const savedTab = localStorage.getItem('settingsTab');
    return savedTab !== null ? JSON.parse(savedTab) : 0;
  });
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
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

  useEffect(() => {
    localStorage.setItem('settingsTab', JSON.stringify(tabValue));
  }, [tabValue]);

  const fetchBranches = (searchQuery: string = "") => {
    const url = `${API.GET_BRANCHES_LIST}?searchQuery=${encodeURIComponent(
      searchQuery
    )}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const branchesList = response?.data.branches;

          setBranches(branchesList);
          if (branchesList.length > 0) {
            setSelectedBranchId(branchesList[0].branch_id);
          }
        } else {
          setBranches([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setBranches([]);
        showAlert(
          "Error occurred while fetching branches. Please try again.",
          "error"
        );
      });
  };

  return (
    <Box className="settings-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="settings-header">
        <Typography variant="h5">Settings</Typography>
        <Box sx={{ width: "17rem" }}>
          <Autocomplete
            size="small"
            fullWidth
            options={branches || []}
            getOptionLabel={(option) => option.name || ""}
            sx={{ backgroundColor: "white" }}
            value={
              branches.find(
                (branch) => branch.branch_id === selectedBranchId
              ) || null
            }
            onChange={(_, newValue) => {
              if (newValue) {
                setSelectedBranchId(newValue.branch_id);
              }
            }}
            renderInput={(params) => <TextField {...params} label="Branches" />}
          />
        </Box>
      </Box>

      <Tabs
        value={tabValue}
        onChange={(_, newValue) => setTabValue(newValue)}
        className="settings-tabs"
      >
        <Tab label="Pre-Payment" className="tab" />
        <Tab label="Post-Payment" className="tab" />
        <Tab label="Lost-Leads" className="tab" />
        <Tab label="Feedback" className="tab" />
        <Tab label="Plans" className="tab" />
        <Tab label="Offers" className="tab" /> 
      </Tabs>

      <Box>
        {tabValue === 0 && selectedBranchId !== null && (
          <PrePaymentSettings branchId={selectedBranchId} />
        )}
        {tabValue === 2 && selectedBranchId !== null && (
          <LostLeadsSettings branchId={selectedBranchId} />
        )}
        {tabValue === 3 && selectedBranchId !== null && (
          <FeedbackSettings branchId={selectedBranchId} />
        )}
        {tabValue === 4 && selectedBranchId !== null && (
          <PlansAndOffersSettings branchId={selectedBranchId} />
        )}
        {tabValue === 5 && selectedBranchId !== null && (
          <OffersSettings branchId={selectedBranchId} /> 
        )}
      </Box>
    </Box>
  );
};

export default AdminSettings;
