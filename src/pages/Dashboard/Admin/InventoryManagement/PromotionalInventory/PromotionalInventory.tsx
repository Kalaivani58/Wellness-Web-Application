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
  const [isDataChanged, setIsDataChanged] = React.useState(false);
  return (
    <Box className="promotional-inventory-container">
      <Dashboard branchId={branchId} isDataChanged = {isDataChanged} setIsDataChanged={setIsDataChanged}/>
      <PromotionalInventoryCard branchId={branchId} setIsDataChanged={setIsDataChanged} />
      <PromotionalIssuedCard branchId={branchId} />
    </Box>
  );
};

export default PromotionalInventory;
