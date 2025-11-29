import React, { useState, useEffect } from "react";
import {
  Box,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Typography,
  Button,
} from "@mui/material";
import { ExpandMore } from "@mui/icons-material";
import dayjs from "dayjs";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import "./BookingClass.scss";
import BookingDashboard from "./BookingDashboard/BookingDashboard";
import BookingDataStructure from "./BookingDataStructure/BookingDataStructure";

interface Branch {
  branch_id: number;
  name: string;
}

const BookingClass: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    "BookingDataStructure" | "BookingDashboard"
  >("BookingDataStructure");

  const [activeSubTab, setActiveSubTab] = useState<"Active" | "Cancelled">(
    "Active"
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
    <Box className="booking-class-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="booking-header">
        <Box className="booking-header-left">
          <Typography className="booking-title">Booking Class</Typography>
          <Typography variant="subtitle2" className="current-date">
            {today}
          </Typography>
        </Box>
        <Box className="booking-branch-selector-container">
          <Typography className="booking-branch-label">Branches</Typography>
          <FormControl className="booking-branch-selector">
            <Select
              value={branchId ?? ""}
              onChange={(event: SelectChangeEvent<number>) =>
                setBranchId(Number(event.target.value))
              }
              displayEmpty
              IconComponent={ExpandMore}
              className="booking-branch-dropdown"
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

      <Box className="booking-tab-navigation">
        <button
          className={`booking-tab ${
            activeTab === "BookingDataStructure" ? "active" : ""
          }`}
          onClick={() => setActiveTab("BookingDataStructure")}
        >
          Data Structure
        </button>
        <button
          className={`booking-tab ${
            activeTab === "BookingDashboard" ? "active" : ""
          }`}
          onClick={() => setActiveTab("BookingDashboard")}
        >
          Dashboard
        </button>
      </Box>

      <Box className="booking-tab-content">
        {activeTab === "BookingDataStructure" && branchId !== null && (
          <>
            <Box className="booking-sub-tab-navigation">
              <Button
                disableRipple
                onClick={() => setActiveSubTab("Active")}
                className={`booking-sub-tab ${
                  activeSubTab === "Active" ? "active" : ""
                }`}
              >
                Active Bookings
              </Button>
              <Button
                disableRipple
                onClick={() => setActiveSubTab("Cancelled")}
                className={`booking-sub-tab ${
                  activeSubTab === "Cancelled" ? "active" : ""
                }`}
              >
                Cancelled Bookings
              </Button>
            </Box>

            <BookingDataStructure activeSubTab={activeSubTab} />
          </>
        )}
        {activeTab === "BookingDashboard" && branchId !== null && (
          <BookingDashboard />
        )}
      </Box>
    </Box>
  );
};

export default BookingClass;