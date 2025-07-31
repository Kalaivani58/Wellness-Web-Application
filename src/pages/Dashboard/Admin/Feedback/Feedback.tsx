import React, { useState, useEffect } from "react";
import {
  Box,
  Tabs,
  Tab,
  Typography,
  Autocomplete,
  TextField,
  InputAdornment,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import dayjs from "dayjs";
import DataStructure from "./Datastructure/DataStructure";
import Dashboard from "./Dashboard/Dashboard";
import "./Feedback.scss";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { Currency } from "lucide-react";

interface Branch {
  branch_id: number;
  name: string;
}
const months = [
  {
    id: 1,
    name: "January",
  },
  {
    id: 2,
    name: "February",
  },
  {
    id: 3,
    name: "March",
  },
  {
    id: 4,
    name: "April",
  },
  {
    id: 5,
    name: "May",
  },
  {
    id: 6,
    name: "June",
  },
  {
    id: 7,
    name: "July",
  },
  {
    id: 8,
    name: "August",
  },
  {
    id: 9,
    name: "September",
  },
  {
    id: 10,
    name: "October",
  },
  {
    id: 11,
    name: "November",
  },
  {
    id: 12,
    name: "December",
  },
];

const Feedback: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number>(dayjs().month() + 1);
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

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box className="feedback-page-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="feedback-header">
        <Box>
          <Typography variant="h5">Feedback</Typography>
          <Typography variant="body2" className="date-display">
            {dayjs().format("MMMM, D")}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: "1rem" }}>
          <Box sx={{ width: "12rem" }}>
            <Autocomplete
              size="small"
              fullWidth
              options={months}
              getOptionLabel={(option) => option.name}
              value={months.find((m) => m.id === selectedMonth) || null}
              onChange={(_, newValue) => {
                if (newValue) {
                  setSelectedMonth(newValue.id); 
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Month"
                  sx={{ backgroundColor: "white" }}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <CalendarTodayIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </Box>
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
              renderInput={(params) => (
                <TextField {...params} label="Branches" />
              )}
            />
          </Box>
        </Box>
      </Box>
      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        className="feedback-header-tabs"
      >
        <Tab label="Data Structure" className="tab" />
        <Tab label="Dashboard" className="tab" />
      </Tabs>

      {tabValue === 0 && selectedBranchId !== null && (
        <DataStructure branchId={selectedBranchId} />
      )}
      {tabValue === 1 && <Dashboard currentMonth={selectedMonth} branchId={selectedBranchId}/>}
    </Box>
  );
};

export default Feedback;
