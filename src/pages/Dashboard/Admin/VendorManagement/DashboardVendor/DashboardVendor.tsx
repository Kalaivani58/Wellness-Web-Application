import React from "react";
import './DashboardVendor.scss';
import { Box } from "@mui/material";
import OrderPerformanceCard from "./OrderPerformanceCard/OrderPerformanceCard";
import VendorPerformanceOverview from "./VendorPerformanceOverview/VendorPerformanceOverview";

import PriceComparisonChart from "./PriceComparisonChart/PriceComparisonChart";
import PriceFluctuationChart from "./PriceFluctuationChart/PriceFluctuationChart";
import VendorScorecard from "./VendorScorecard/VendorScorecard";
import ProductOrderVolume from "./ProductOrderVolume/ProductOrderVolume";

const DashboardVendor: React.FC<{ branchId: number }> = ({ branchId }) => {
  return (
    <Box className="dashboard-vendor-wrapper">

      <Box className="dashboard-vendor-row">
        <OrderPerformanceCard />
        <VendorPerformanceOverview />
           <ProductOrderVolume/>
      </Box>
      

      <Box className="dashboard-vendor-row">
        {/* THIS IS THE CHANGE:
          Pass the 'branchId' prop down to the child component.
        */}
        <PriceComparisonChart branchId={branchId} />
        <PriceFluctuationChart branchId={branchId}/>
        <VendorScorecard/>
      </Box>

    </Box>
  );
};

export default DashboardVendor;