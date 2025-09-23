import React from "react";
import { Box } from "@mui/material";
import "./PromotionalInventory.scss";
import Dashboard from "./Dashboard/Dashboard";
import PromotionalInventoryCard from "./PromotionalInventoryCard/PromotionalInventoryCard";
import PromotionalIssuedCard from "./PromotionalIssuedCard/PromotionalIssuedCard";

interface PromotionalInventoryProps {
  branchId: number;
}

const PromotionalInventory: React.FC<PromotionalInventoryProps> = ({
  branchId,
}) => {
  return (
    <Box className="promotional-inventory-container">
      <Dashboard branchId={branchId} />
      <PromotionalInventoryCard branchId={branchId} />
      <PromotionalIssuedCard branchId={branchId} />
    </Box>
  );
};

export default PromotionalInventory;
