import React from 'react';
import PreSaleOffersCard from './PreSaleOffers/PreSaleOffersCard';
import MembershipRenewalCard from './MembershipRenewalCard/MembershipRenewalCard';
import { Box } from '@mui/material';
import './AdminOffersDashboard.scss'; 
import PTSubscriptionOffersCard from './PTSubscriptionOffersCard/PTSubscriptionOffersCard';
import PTRenewalCard from './PTRenewalCard/PTRenewalCard';
import CardBookingOffersCard from './CardBookingOffersCard/CardBookingOffersCard';
import CampaignBasedOffersCard from './CampaignBasedOffersCard/CampaignBasedOffersCard';
import WalletIntegrationCard from './WalletIntegrationCard/WalletIntegrationCard';
import FeedbackSurveyMetricsCard from './FeedbackSurveyMetricsCard/FeedbackSurveyMetricsCard';

const AdminOffersDashboard : React.FC = () => {


  return (
    <Box className="app-container"> 
      <PreSaleOffersCard />
      <MembershipRenewalCard />
      <PTSubscriptionOffersCard/>
      <PTRenewalCard />
      <CardBookingOffersCard/>
      <CampaignBasedOffersCard />
      <WalletIntegrationCard />
      <FeedbackSurveyMetricsCard />
    
    </Box>
  );
};

export default AdminOffersDashboard
