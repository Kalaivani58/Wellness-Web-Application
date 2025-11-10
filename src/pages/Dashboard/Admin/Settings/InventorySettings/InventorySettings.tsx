import React, { useState, useEffect, useCallback } from 'react';
import GeneralSettings from './GeneralSettings/GeneralSettings';
import VerificationRules from './VerificationRules/VerificationRules';
import NotificationsAlerts from './NotificationsAlerts/NotificationsAlerts';
import { Box, Grid, CircularProgress } from '@mui/material';
import './InventorySettings.scss';
import VendorSettings from './VendorSettings/VendorSettings';
import TriggerSettings from './TriggerSettings/TriggerSettings';
import SpecificationTypesCard, {
  SpecType,
} from './SpecificationTypesCard/SpecificationTypesCard';
import MapCategoriesCard from './MapCategoriesCard/MapCategoriesCard';

import CustomAlert from '../../../../../components/Alert/CustomAlert';
import { apiGet, apiPost, apiPut } from '../../../../../services/ApiServices';
import * as API from '../../../../../constants/api';

export interface InventorySettingsData {
  id?: string;
  branchId?: string | number;
  general?: any;
  vendor?: any;
  verification?: any;
  notifications?: any;
  specificationTypes?: SpecType[]; 
  mapCategories?: any;
  trigger?: any;
  mappings?: { category: string; spec: string }[];
  priceUpdateTrigger?: any;
}

const InventorySettings: React.FC<{ branchId: number }> = ({ branchId }) => {
  const [settingsData, setSettingsData] = useState<InventorySettingsData | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<
    'error' | 'warning' | 'info' | 'success'
  >('error');

  const showAlert = (
    message: string,
    severity: 'error' | 'warning' | 'info' | 'success'
  ) => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const fetchInventorySettings = useCallback(() => {
    if (!branchId) return;

    setLoading(true);

    apiGet(`${API.GET_INVENTORY_SETTINGS_API}/${branchId}`)
      .then(response => {
        if (response.success) {
          setSettingsData(response.data);
        } else {
          setSettingsData(null);
        }
      })
      .catch((error: any) => {
        console.error('Error fetching settings:', error);
        setSettingsData(null);
        showAlert(
          error.message || 'Error fetching inventory settings.',
          'error'
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [branchId]);

  useEffect(() => {
    if (branchId) {
      fetchInventorySettings();
    }
  }, [branchId, fetchInventorySettings]);

  const handleSaveSettings = (
    updatedData: Partial<InventorySettingsData>
  ) => {
    if (!branchId) {
      showAlert('Cannot save settings, Branch ID is missing.', 'error');
      return;
    }

    setLoading(true);

    const dataToSave = {
      ...(settingsData || {}),
      ...updatedData,
    };

    let savePromise;

    if (settingsData && settingsData.id) {
      savePromise = apiPut(
        API.updateInventorySettingsApi(branchId),
        dataToSave
      );
    } else {
      savePromise = apiPost(API.CREATE_INVENTORY_SETTINGS_API, {
        ...dataToSave,
        branchId: branchId,
      });
    }

    savePromise
      .then(response => {
        const isSuccess = response && (response.success !== false);
        
        if (isSuccess) {
          showAlert('Settings saved successfully!', 'success');
          fetchInventorySettings();
        } else {
          showAlert(response?.message || 'Failed to save settings.', 'error');
          setLoading(false);
        }
      })
      .catch((error: any) => {
        console.error('Error saving settings:', error);
        showAlert(error.message || 'An error occurred while saving.', 'error');
        setLoading(false);
      });
  };

  const handleSpecTypesChange = (newSpecTypes: SpecType[]) => {
    setSettingsData(prevData => ({
      ...(prevData || {}),
      specificationTypes: newSpecTypes,
    }));
  };

  if (loading && !settingsData) {
    return (
      <Box className="inventory-settings-loading-container">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="inventory-settings-container">
        {loading && (
          <Box className="inventory-settings-overlay">
            <CircularProgress />
          </Box>
        )}
        <Grid container spacing={4} className="inventory-settings-grid">
          <Grid item xs={12} lg={6}>
            <GeneralSettings
              settings={settingsData?.general}
              onSave={handleSaveSettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <VendorSettings
              settings={settingsData?.vendor}
              onSave={handleSaveSettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <VerificationRules
              settings={settingsData?.verification}
              onSave={handleSaveSettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <NotificationsAlerts
              settings={settingsData?.notifications}
              onSave={handleSaveSettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <SpecificationTypesCard
              settings={settingsData?.specificationTypes} 
              onSave={handleSaveSettings}
              setSpecificationTypesParent={handleSpecTypesChange}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <MapCategoriesCard
              settings={settingsData?.mapCategories}
              specificationTypes={settingsData?.specificationTypes} 
              onSave={handleSaveSettings}
            />
          </Grid>

          <Grid item xs={12}>
            <TriggerSettings
              settings={settingsData?.priceUpdateTrigger} 
              onSave={handleSaveSettings}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default InventorySettings;