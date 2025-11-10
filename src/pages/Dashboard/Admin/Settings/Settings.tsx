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
import TaskSettings from "./TaskSettings/TaskSettings";
import SurveySettings from "./SurveySettings/SurveySettings";
import RemainderSettings from "./RemainderSettings/RemainderSettings";
import WalletSettings from "./WalletSettings/WalletSettings";
import BookingSettings from "./BookingSettings/BookingSettings";
import EngagementSettings from "./EngagementSettings/EngagementSettings";
import InventorySettings from "./InventorySettings/InventorySettings";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";

interface Branch {
  branch_id: number;
  name: string;
}

const AdminSettings: React.FC = () => {
  const [tabValue, setTabValue] = useState(() => {
    const savedTab = localStorage.getItem("settingsTab");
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
    localStorage.setItem("settingsTab", JSON.stringify(tabValue));
  }, [tabValue]);

  useEffect(() => {
    setTabValue(0);
  }, []);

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
        <Box className="branch">
          <Autocomplete
            size="small"
            fullWidth
            options={branches || []}
            getOptionLabel={(option) => option.name || ""}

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
        variant="scrollable"
        scrollButtons="auto"
        aria-label="scrollable auto tabs example"
      >
        <Tab label="Pre-Payment" className="tab" />
        <Tab label="Post-Payment" className="tab" />
        <Tab label="Lost-Leads" className="tab" />
        <Tab label="Feedback" className="tab" />
        <Tab label="Plans" className="tab" />
        <Tab label="Offers" className="tab" />
        <Tab label="Tasks" className="tab" />
        <Tab label="Surveys" className="tab" />
        <Tab label="Inventory" className="tab" />
        <Tab label="Reminders" className="tab" />
        <Tab label="Wallet" className="tab" />
        <Tab label="Booking" className="tab" />
        <Tab label="Engagement" className="tab" />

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
        {tabValue === 7 && selectedBranchId !== null && (
          <SurveySettings branchId={selectedBranchId} />
        )}
        {tabValue === 6 && selectedBranchId !== null && (
          <TaskSettings branchId={selectedBranchId} />
        )}
        {tabValue === 8 && selectedBranchId !== null && (
          <InventorySettings branchId={selectedBranchId} />
        )}
        {tabValue === 9 && selectedBranchId !== null && (
          <RemainderSettings branchId={selectedBranchId} />
        )}
        {tabValue === 10 && selectedBranchId !== null && (
          <WalletSettings branchId={selectedBranchId} />
        )}
        {tabValue === 11 && selectedBranchId !== null && (
          <BookingSettings />
        )}

        {tabValue === 12 && selectedBranchId !== null && (
          <EngagementSettings />
        )}

      </Box>
    </Box>
  );
};

export default AdminSettings;