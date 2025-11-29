import React, { useState, useEffect } from "react";
import GeneralSettings from "./GeneralSettings/GeneralSettings";
import VerificationRules from "./VerificationRules/VerificationRules";
import NotificationsAlerts from "./NotificationsAlerts/NotificationsAlerts";
import { Box, Grid, CircularProgress } from "@mui/material";
import "./InventorySettings.scss";
import VendorSettings from "./VendorSettings/VendorSettings";
import TriggerSettings from "./TriggerSettings/TriggerSettings";
import SpecificationTypesCard from "./SpecificationTypesCard/SpecificationTypesCard";
import MapCategoriesCard from "./MapCategoriesCard/MapCategoriesCard";

import CustomAlert from "../../../../../components/Alert/CustomAlert";
import { apiGet, apiPost, apiPut } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";

export type DynamicObject = Record<string, string | boolean | number | null>;

export type SpecOptions = Record<string, boolean>;

export type ProductSpecifications = Record<string, SpecOptions>;

export interface ProductCategoryMapItem {
  id?: number;
  name: string;
  description: string;
  category: string;
  unit: string;
  status: boolean;
}

export interface InventorySettingsData {
  discrepancyHandling: {
    assignDefaultRole: string;
  };

  vendorSettings: {
    ivrIntegration: boolean;
    vendorDiscoverySource: DynamicObject;
  };

  verificationRules: {
    vendorBackgroundVerification: boolean;
    verificationTypes: DynamicObject;
    assignVerifierRole: string;
  };

  notificationsAndAlerts: {
    lowStockAlerts: string;
    alertsSendTo: string;
    expiryAlertsDays: number;
    orderUpdatesAlerts: DynamicObject;
  };

  defineSpecificationTypes: {
    productSpecifications: ProductSpecifications;
  };

  mapProductCategoriesToSpecificationTypes: {
    productCategoryMapping: ProductCategoryMapItem[];
  };

  priceUpdateTrigger: {
    triggerType: string;
    frequencyMonths: number;
    vendorStatus: boolean;
    vendorIds: number[];
    description: string;
  };

  metadata: {
    createdBy: string | null;
    createdAt: string;
  };
}

export interface InventorySettingsPayload {
  vendorVerification: boolean;
  verifierRole: string;
  lowStockThreshold: number;
  alertRole: string;
  expiryAlertDays: number;
  priceTrigger: string;
  priceTriggerMonths: number;
  vendorStatus: boolean;
  triggerDescription: string;
  verificationSources: DynamicObject;
  discorveySources: DynamicObject;
  orderAlerts: DynamicObject;
  productCategoryMapping: ProductCategoryMapItem[];
  productSpecifications: ProductSpecifications;
  discrepencyRole: string;
  ivrIntegration: boolean;
  vendorIds: string[] | number[] | null;
}

const InventorySettings: React.FC<{ branchId: number }> = ({ branchId }) => {
  const [settingsData, setSettingsData] =
    useState<InventorySettingsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const fetchSettings = () => {
    setLoading(true);
    apiGet(`${API.GET_INVENTORY_SETTINGS_API}/${branchId}`)
      .then((response) => {
        if (response?.status?.code === 1000) {
          setSettingsData(response.data.settings);
        } else if (response?.status?.code === 4002) {
          setSettingsData(null);
        } else {
          showAlert(response.status.message, "error");
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        showAlert("Error fetching settings.", "error");
      });
  };

  useEffect(() => {
    fetchSettings();
  }, [branchId]);

  //might need later
  // const handleCreateInventorySettings = (
  //   data: Partial<InventorySettingsPayload>
  // ) => {
  //   const payload = {
  //     ...data,
  //     branchId: branchId,
  //   };

  //   apiPost(API.CREATE_INVENTORY_SETTINGS_API, payload)
  //     .then((response) => {
  //       if (response?.status?.code === 1000) {
  //         fetchSettings();
  //       } else {
  //         showAlert(response.status.message, "error");
  //       }
  //     })
  //     .catch((err) => {
  //       showAlert("Error creating settings.", "error");
  //       console.error(err);
  //     });
  // };

  const handleUpdateInventorySettings = (
    data: Partial<InventorySettingsPayload>
  ) => {
    const payload = {
      ...data,
    };

    apiPut(`${API.UPDATE_INVENTORY_SETTINGS_API}/${branchId}`, payload)
      .then((response) => {
        if (response?.status?.code === 1000) {
          fetchSettings();
        } else {
          showAlert(response.status.message, "error");
        }
      })
      .catch(() => {
        showAlert("Error updating settings.", "error");
      });
  };

  const createProductMaster = (productData: ProductCategoryMapItem) => {
    const payload = {
      ...productData,
      branchId: branchId,
    };
    apiPost(API.CREATE_PRODUCT_MASTER_API, payload)
      .then((res) => {
        if (res?.status?.code === 1000) {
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

  const updateProductMaster = (productData: ProductCategoryMapItem) => {
    if (!productData.id) {
      showAlert("Product ID is missing, cannot update.", "error");
      return;
    }
    const { id, ...payload } = productData;

    apiPut(API.updateProductMasterApi(id), payload)
      .then((res) => {
        if (res?.status?.code === 1000) {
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
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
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
              settings={settingsData?.discrepancyHandling}
              onSave={handleUpdateInventorySettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <VendorSettings
              settings={settingsData?.vendorSettings}
              onSave={handleUpdateInventorySettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <VerificationRules
              settings={settingsData?.verificationRules}
              onSave={handleUpdateInventorySettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <NotificationsAlerts
              settings={settingsData?.notificationsAndAlerts}
              onSave={handleUpdateInventorySettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <SpecificationTypesCard
              settings={settingsData?.defineSpecificationTypes}
              onSave={handleUpdateInventorySettings}
            />
          </Grid>

          <Grid item xs={12} lg={6}>
            <MapCategoriesCard
              settings={settingsData?.mapProductCategoriesToSpecificationTypes}
              specificationTypes={
                settingsData?.defineSpecificationTypes?.productSpecifications
              }
              onSave={handleUpdateInventorySettings}
              createProductMaster={createProductMaster}
              updateProductMaster={updateProductMaster}
            />
          </Grid>

          <Grid item xs={12}>
            <TriggerSettings
              settings={settingsData?.priceUpdateTrigger}
              onSave={handleUpdateInventorySettings}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default InventorySettings;
