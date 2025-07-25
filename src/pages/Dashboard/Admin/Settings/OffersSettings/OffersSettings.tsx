import React from "react";
import OfferSettingsCard from "./OfferSettingsCard/OfferSettingsCard";
import OfferBuilderPage from "./OfferBuilderPage/OfferBuilderPage";
import OfferConsolePreview from "./OfferConsolePreview/OfferConsolePreview";
import OfferRedeem from "./OfferRedeem/OfferRedeem";

const OffersSettings: React.FC = () => {
  return (
    <>
    <OfferSettingsCard />
    <OfferBuilderPage />
    <OfferConsolePreview />
    <OfferRedeem/>
    </>
  );
};

export default OffersSettings;
