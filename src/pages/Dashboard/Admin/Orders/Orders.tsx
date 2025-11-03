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
import { ExpandMore, Add } from "@mui/icons-material";
import dayjs from "dayjs";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import "./Orders.scss";
import PromotionalManagementOrders from "./PromotionalManagementOrders/PromotionalManagementOrders";
import OperationalManagementOrders from "./OperationalManagementOrders/OperationalManagementOrders";
import CreateOrderPromotional from "./PromotionalManagementOrders/CreateOrderPromotional/CreateOrderPromotional";
import CreateOrderOperational from "./OperationalManagementOrders/CreateOrderOperational/CreateOrderOperational";

interface Branch {
  branch_id: number;
  name: string;
}
interface CreateOrderOperationalProps {
  onBack: () => void;
}

const Orders: React.FC<CreateOrderOperationalProps> = ({ }) => {
  const [activeTab, setActiveTab] = useState<
    "PromotionalManagementOrders" | "OperationalManagementOrders"
  >("PromotionalManagementOrders");
  const [view, setView] = useState<'list' | 'create'>('list');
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

  const handleCreateOrderClick = () => {
    setView('create');
  };



  const today = dayjs().format("MMMM DD");

  return (
    <Box className="orders-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="orders-header">
        <Box className="orders-header-left">
          <Typography className="orders-title">Orders</Typography>
          <Typography variant="subtitle2" className="current-date">
            {today}
          </Typography>
        </Box>

        <Box className="orders-branch-selector-container">
          <Typography className="orders-branch-label">Branches</Typography>
          <FormControl className="orders-branch-selector">
            <Select
              value={branchId?.toString() ?? ""}
              onChange={(event: SelectChangeEvent<string>) =>
                setBranchId(Number(event.target.value))
              }
              displayEmpty
              IconComponent={ExpandMore}
              className="orders-branch-dropdown"
            >
              {branches.map((branch) => (
                <MenuItem
                  key={branch.branch_id}
                  value={branch.branch_id.toString()}
                >
                  {branch.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* REMOVED: The .orders-actions-container is no longer needed 
      */}

      <Box className="orders-tab-navigation">
        {/* ADDED: Wrapper for tabs */}
        <Box className="orders-tabs-left">
          <button
            className={`orders-tab ${
              activeTab === "PromotionalManagementOrders" ? "active" : ""
            }`}
            onClick={() => {
              setActiveTab("PromotionalManagementOrders");
              setView('list');
            }}
          >
            Promotional Management
          </button>
          <button
            className={`orders-tab ${
              activeTab === "OperationalManagementOrders" ? "active" : ""
            }`}
            onClick={() => {
              setActiveTab("OperationalManagementOrders");
              setView('list');
            }}
          >
            Operational Management
          </button>
        </Box>

        {/* MOVED: The "Create Order" button is now inside the tab navigation */}
        {view === 'list' && (
          <Button
            variant="contained"
            className="orders-action-btn create-order"
            startIcon={<Add />}
            onClick={handleCreateOrderClick}
          >
            Create Order
          </Button>
        )}
      </Box>

      <Box className="orders-tab-content">
        {activeTab === "PromotionalManagementOrders" && branchId !== null &&
          (view === 'create' ? (
            <CreateOrderPromotional  />
          ) : (
            <PromotionalManagementOrders />
          ))}
        {activeTab === "OperationalManagementOrders" && branchId !== null &&
          (view === 'create' ? (
            <CreateOrderOperational  />
          ) : (
            <OperationalManagementOrders />
          ))}
      </Box>
    </Box>
  );
};

export default Orders;