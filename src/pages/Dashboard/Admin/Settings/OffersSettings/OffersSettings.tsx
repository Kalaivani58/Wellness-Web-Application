import React from "react";
import OfferSettingsCard from "./OfferSettingsCard/OfferSettingsCard";
import OfferBuilderPage from "./OfferBuilderPage/OfferBuilderPage";
import OfferConsolePreview from "./OfferConsolePreview/OfferConsolePreview";


const OffersSettings: React.FC = () => {
  return (
    <>
    <OfferSettingsCard />
    <OfferBuilderPage />
    <OfferConsolePreview />
  
    </>
  );
};

export default OffersSettings;
