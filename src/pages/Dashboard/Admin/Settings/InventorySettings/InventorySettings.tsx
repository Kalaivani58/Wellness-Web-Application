import React from 'react';
import GeneralSettings from './GeneralSettings/GeneralSettings';
import VerificationRules from './VerificationRules/VerificationRules';
import NotificationsAlerts from './NotificationsAlerts/NotificationsAlerts';
import { Box, Grid } from '@mui/material';
import './InventorySettings.scss';
import VendorSettings from './VendorSettings/VendorSettings';
import TriggerSettings from './TriggerSettings/TriggerSettings';
// import PriceUpdateSettings from './PriceUpdateSettings/PriceUpdateSettings';
import SpecificationTypesCard from './SpecificationTypesCard/SpecificationTypesCard';
import MapCategoriesCard from './MapCategoriesCard/MapCategoriesCard';

const InventorySettings: React.FC = () => {
  return (
    <Box className="inventory-settings-container">
      <Grid container spacing={4} className="inventory-settings-grid">

      

        <Grid item xs={12} lg={6}>
          <GeneralSettings />
        </Grid>

         <Grid item xs={12} lg={6}>
          <VendorSettings />
        </Grid>

        <Grid item xs={12} lg={6}>
          <VerificationRules />
        </Grid>

    
        <Grid item xs={12} lg={6}>
          <NotificationsAlerts />
        </Grid>

         <Grid item xs={12} lg={6}>
        <SpecificationTypesCard/>
        </Grid>

        <Grid item xs={12} lg={6}>
   <MapCategoriesCard/>
        </Grid>
        
        <TriggerSettings />
        {/* <PriceUpdateSettings /> */}
      </Grid>
    </Box>
  );
};

export default InventorySettings;