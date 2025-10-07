import React from "react";
import './DashboardVendor.scss';
import { Box } from "@mui/material";
import OrderPerformanceCard from "./OrderPerformanceCard/OrderPerformanceCard";
import VendorPerformanceOverview from "./VendorPerformanceOverview/VendorPerformanceOverview";
import OnTimeDeliveryTrend from "./OnTimeDeliveryTrend/OnTimeDeliveryTrend";
import PriceComparisonChart from "./PriceComparisonChart/PriceComparisonChart";
import PriceFluctuationChart from "./PriceFluctuationChart/PriceFluctuationChart";
import VendorScorecard from "./VendorScorecard/VendorScorecard";
import FrequentlyOrderedProducts from "./FrequentlyOrderedProducts/FrequentlyOrderedProducts";

const DashboardVendor: React.FC<{ branchId: number }> = () => {
  return (
    <Box className="dashboard-vendor-wrapper">

      <Box className="dashboard-vendor-row">
        <OrderPerformanceCard />
        <VendorPerformanceOverview />
        <OnTimeDeliveryTrend />
      </Box>
      

      <Box className="dashboard-vendor-row">
        <PriceComparisonChart/>
        <PriceFluctuationChart/>
        <VendorScorecard/>
      </Box>


      <Box className="dashboard-vendor-row-bottom">
        <FrequentlyOrderedProducts/>
      </Box>
    </Box>
  );
};

export default DashboardVendor;
