import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Tabs,
  Tab,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs"; 
import OffersManagement from "./OffersManagement/OffersManagement";
import OfferUtilizationData from "./OfferUtilizationData/OfferUtilizationData";
import AdminOffersDashboard from "./AdminOffersDashboard/AdminOffersDashboard";

import "./Offers.scss";

const branchOptions = ["Slam - vadavalli"];

const Offer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [branchFilter, setBranchFilter] = useState<string>(branchOptions[0]);
  const [tabValue, setTabValue] = useState<number>(0);

  const resolveActiveTabIndex = () => {
    if (location.pathname.includes("offers-management")) return 0;
    if (location.pathname.includes("offer-utilization-data")) return 1;
    if (location.pathname.includes("admin-offers-dashboard")) return 2;
    return 0;
  };

  useEffect(() => {
    const activeTab = resolveActiveTabIndex();
    if (tabValue !== activeTab) {
      setTabValue(activeTab);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (
      location.pathname === "/dashboard/admin-dashboard/offers" ||
      location.pathname === "/dashboard/admin-dashboard/offers/"
    ) {
      navigate("/dashboard/admin-dashboard/offers/offers-management", {
        replace: true,
      });
    }
  }, [location.pathname, navigate]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    let subPath = "";
    if (newValue === 0) subPath = "offers-management";
    else if (newValue === 1) subPath = "offer-utilization-data";
    else if (newValue === 2) subPath = "admin-offers-dashboard";

    navigate(`/dashboard/admin-dashboard/offers/${subPath}`);
  };

  const today = dayjs().format("MMMM, DD"); 

  return (
 <Box className="offers-main-container">

  <Box className="sticky-header-tabs">
    <Box className="page-header">
      <Box>
        <Typography variant="h5" className="page-title">
          {tabValue === 0
            ? "Offers Management"
            : tabValue === 1
            ? "Offer Utilization Data"
            : "Offers Dashboard"}
        </Typography>
        <Typography variant="subtitle2" className="today-date">
          {today}
        </Typography>
      </Box>

      <TextField
        select
        label="Branches"
        value={branchFilter}
        onChange={(e) => setBranchFilter(e.target.value)}
        variant="outlined"
        size="small"
        className="branch"
      >
        {branchOptions.map((branch, index) => (
          <MenuItem key={index} value={branch}>
            {branch}
          </MenuItem>
        ))}
      </TextField>
    </Box>

    <Tabs
      value={tabValue}
      onChange={handleTabChange}
      className="offers-header-tabs"
      indicatorColor="primary"
      textColor="primary"
      variant="scrollable"
      scrollButtons="auto"
    >
      <Tab label="Offers Management" />
      <Tab label="Offer Utilization Data" />
      <Tab label="Offers Dashboard" />
    </Tabs>
  </Box>


  <Box className="content-area">
    {tabValue === 0 && <OffersManagement branchName={branchFilter} />}
    {tabValue === 1 && <OfferUtilizationData branchName={branchFilter} />}
    {tabValue === 2 && <AdminOffersDashboard branchName={branchFilter} />}
  </Box>
</Box>

  );
};

export default Offer;
