import React from "react";
import OfferSettingsCard from "./OfferSettingsCard/OfferSettingsCard";
import OfferBuilderPage from "./OfferBuilderPage/OfferBuilderPage";
import OfferConsolePreview from "./OfferConsolePreview/OfferConsolePreview";

interface OffersSettingsProps {
  branchId:number;
}

const OffersSettings: React.FC<OffersSettingsProps> = ({branchId}) => {
  return (
    <>
    <OfferSettingsCard branchId={branchId} />
    <OfferBuilderPage branchId={branchId}/>
    <OfferConsolePreview branchId={branchId}/>
  
    </>
  );
};

export default OffersSettings;
