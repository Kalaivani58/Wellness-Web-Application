import React from "react";
import RewardTriggers from "./RewardTriggers/RewardTriggers";
import PointsExpiryManagement from "./PointsExpiryManagement/PointsExpiryManagement";
import RedeemItemsList from "./RedeemitemsList/RedeemitemsList";

interface WalletSettingsProps {
  branchId: number;
}
const WalletSettings: React.FC<WalletSettingsProps> = () => {
  return (
    <>
      <RewardTriggers />
      <RedeemItemsList />
      <PointsExpiryManagement />
    </>
  )
};

export default WalletSettings;
