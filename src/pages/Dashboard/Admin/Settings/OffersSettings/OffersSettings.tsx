import React, { useState } from "react";
import OfferSettingsCard from "./OfferSettingsCard/OfferSettingsCard";
import OfferBuilderPage from "./OfferBuilderPage/OfferBuilderPage";
import OfferConsolePreview from "./OfferConsolePreview/OfferConsolePreview";

interface OffersSettingsProps {
  branchId: number;
}

const OffersSettings: React.FC<OffersSettingsProps> = ({ branchId }) => {
  const [isOfferCreated, setIsOfferCreated] = useState(false);
  return (
    <>
      <OfferSettingsCard branchId={branchId} />
      <OfferBuilderPage
        branchId={branchId}
        setIsOfferCreated={setIsOfferCreated}
      />
      <OfferConsolePreview
        branchId={branchId}
        isOfferCreated={isOfferCreated}
      />
    </>
  );
};

export default OffersSettings;
