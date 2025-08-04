import React, { useEffect, useState } from "react";
import { Box } from "@mui/material";
import PreSaleOffersCard from "./PreSaleOffers/PreSaleOffersCard";
import MembershipRenewalCard from "./MembershipRenewalCard/MembershipRenewalCard";
import PTSubscriptionOffersCard from "./PTSubscriptionOffersCard/PTSubscriptionOffersCard";
import PTRenewalCard from "./PTRenewalCard/PTRenewalCard";
import CardBookingOffersCard from "./CardBookingOffersCard/CardBookingOffersCard";
// import CampaignBasedOffersCard from "./CampaignBasedOffersCard/CampaignBasedOffersCard";
import WalletIntegrationCard from "./WalletIntegrationCard/WalletIntegrationCard";
import FeedbackSurveyMetricsCard from "./FeedbackSurveyMetricsCard/FeedbackSurveyMetricsCard";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import dayjs from "dayjs";
import "./AdminOffersDashboard.scss";

interface AdminOffersDashboardProps {
  branchId: number;
}

const AdminOffersDashboard: React.FC<AdminOffersDashboardProps> = ({ branchId }) => {
  const [serviceIds, setServiceIds] = useState<{
    preSale?: number;
    membership?: number;
    ptSubscription?: number;
    ptRenewal?: number;
    cardBooking?: number;
    campaign?: number;
    wallet?: number;
    feedback?: number;
    survey?: number;
  }>({});

  const currentMonth = dayjs().month() + 1;

  useEffect(() => {
    if (!branchId) return;

    apiGet(API.get_service_types_api(branchId, "offer"))
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          const ids: typeof serviceIds = {};

          for (const item of res.data) {
            const name = item.name?.toLowerCase() || "";

            if (name.includes("pre") && name.includes("sale")) {
              ids.preSale = item.id;
            } else if (name.includes("member")) {
              ids.membership = item.id;
            } else if (name.includes("session")) {
              ids.ptSubscription = item.id;
            } else if (name.includes("renewal") && name.includes("pt")) {
              ids.ptRenewal = item.id;
            } else if (name.includes("classes")) {
              ids.cardBooking = item.id;
          
            } else if (name.includes("feedback")) {
              ids.feedback = item.id;
            } else if (name.includes("survey")) {
              ids.survey = item.id;
            }
          }

          setServiceIds(ids);
        } else {
          setServiceIds({});
        }
      })
      .catch(() => setServiceIds({}));
  }, [branchId]);

  return (
    <Box className="app-container">
      {serviceIds.preSale && (
        <PreSaleOffersCard
          branchId={branchId}
          serviceId={serviceIds.preSale}
          month={currentMonth}
        />
      )}

      {serviceIds.membership && (
        <MembershipRenewalCard
          branchId={branchId}
          serviceId={serviceIds.membership}
          month={currentMonth}
        />
      )}

      {serviceIds.ptSubscription && (
        <PTSubscriptionOffersCard
          branchId={branchId}
          serviceId={serviceIds.ptSubscription}
          month={currentMonth}
        />
      )}

      {serviceIds.ptRenewal && (
        <PTRenewalCard
          branchId={branchId}
          serviceId={serviceIds.ptRenewal}
          month={currentMonth}
        />
      )}

      {serviceIds.cardBooking && (
        <CardBookingOffersCard
          branchId={branchId}
          serviceId={serviceIds.cardBooking}
          month={currentMonth}
        />
      )}

      {/* {serviceIds.campaign && (
        <CampaignBasedOffersCard
          branchId={branchId}
          serviceId={serviceIds.campaign}
          month={currentMonth}
        />
      )}           can be used if needed(dont remove)*/}   
      

      {serviceIds.wallet && (
        <WalletIntegrationCard
          branchId={branchId}
          serviceId={serviceIds.wallet}
          month={currentMonth}
        />
      )}

      {(serviceIds.feedback || serviceIds.survey) && (
        <FeedbackSurveyMetricsCard
          branchId={branchId}
          feedbackServiceId={serviceIds.feedback}
          surveyServiceId={serviceIds.survey}
          month={currentMonth}
        />
      )}
    </Box>
  );
};

export default AdminOffersDashboard;
