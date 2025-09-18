import React from "react";
import RewardTriggers from "./RewardTriggers/RewardTriggers";
import PointsExpiryManagement from "./PointsExpiryManagement/PointsExpiryManagement";
import WalletRedeemSettings from "./WalletRedeemSettings/WalletRedeemSettings";


interface WalletSettingsProps {
  branchId: number;
}

const WalletSettings: React.FC<WalletSettingsProps> = ({ branchId }) => {
  return (
    <>
      <RewardTriggers />
      <PointsExpiryManagement />
      <WalletRedeemSettings />

    </>
  )
};

export default WalletSettings;
