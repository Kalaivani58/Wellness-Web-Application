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
  >('success');

  const showAlert = (
    message: string,
    severity: 'error' | 'warning' | 'info' | 'success'
  ) => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const fetchSettings = useCallback(() => {
    setLoading(true);
    apiGet(`${API.GET_INVENTORY_SETTINGS_API}?branchId=${branchId}`)
      .then((response) => {
        if (response?.status?.code === 1000) {
          setSettingsData(response.data);
        } else if (response?.status?.code === 4002) {
          setSettingsData(null);
        } else {
          showAlert(response.status.message, 'error');
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        showAlert('Error fetching settings.', 'error');
      });
  }, [branchId]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSaveSettings = (data: Partial<InventorySettingsData>) => {
    const apiCall = settingsData?.id ? apiPut : apiPost;
    const url = settingsData?.id
      ? API.updateInventorySettingsApi(settingsData.id)
      : API.CREATE_INVENTORY_SETTINGS_API;

    const payload = {
      ...(settingsData || {}),
      ...data,
      branchId: branchId,
    };

    apiCall(url, payload)
      .then((response) => {
        if (response?.status?.code === 1000) {
          showAlert('Settings saved successfully.', 'success');
          fetchSettings();
        } else {
          showAlert(response.status.message, 'error');
        }
      })
      .catch(() => {
        showAlert('Error saving settings.', 'error');
      });
  };

  const handleSpecTypesChange = (specTypes: SpecType[]) => {
    setSettingsData((prev) => ({
      ...(prev || {}),
      specificationTypes: specTypes,
    }));
  };


  const createProductMaster = (productData: any, callback?: () => void) => {
    const payload = {
      ...productData,
      branchId: branchId, 
    };
    apiPost(API.CREATE_PRODUCT_MASTER_API, payload)
      .then((res) => {
        if (res?.status?.code === 1000) {
          showAlert("Product master created successfully", "success");
          if (callback) callback(); 
          fetchSettings(); 
        } else {
          showAlert(
            res?.status?.message || "Failed to create product.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while creating product.", "error");
      });
  };

  const updateProductMaster = (productData: any, callback?: () => void) => {
    if (!productData.id) {
      showAlert("Product ID is missing, cannot update.", "error");
      return;
    }
    const { id, ...payload } = productData;

    apiPut(API.updateProductMasterApi(id), payload)
      .then((res) => {
        if (res?.status?.code === 1000) {
          showAlert("Product master updated successfully", "success");
          if (callback) callback();
          fetchSettings(); 
        } else {
          showAlert(
            res?.status?.message || "Failed to update product.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while updating product.", "error");
      });
  };


  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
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
        <Grid container spacing={3}>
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
              branchId={branchId} 
              createProductMaster={createProductMaster} 
              updateProductMaster={updateProductMaster}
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