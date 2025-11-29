import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  Divider,
  Typography,
  Button,
  FormControl,
  Select,
  MenuItem,
  IconButton,
  SelectChangeEvent,
  TextField,
} from "@mui/material";
import {
  Add as AddIcon,
  Close as CloseIcon,
  Check as CheckIcon,
} from "@mui/icons-material";
import "./MapCategoriesCard.scss";
import {
  InventorySettingsData,
  InventorySettingsPayload,
  ProductSpecifications,
  ProductCategoryMapItem,
} from "../InventorySettings";

interface MapCategoriesCardProps {
  settings:
    | InventorySettingsData["mapProductCategoriesToSpecificationTypes"]
    | undefined;
  onSave: (data: Partial<InventorySettingsPayload>) => void;
  specificationTypes: ProductSpecifications | undefined;
  createProductMaster: (productData: ProductCategoryMapItem) => void;
  updateProductMaster: (productData: ProductCategoryMapItem) => void;
}

const MapCategoriesCard: React.FC<MapCategoriesCardProps> = ({
  settings,
  specificationTypes,
  onSave,
  createProductMaster,
  updateProductMaster,
}) => {
  const [categoryMappings, setCategoryMappings] = useState<
    ProductCategoryMapItem[]
  >([]);

  const [isAdding, setIsAdding] = useState(false);

  const [newMapping, setNewMapping] = useState<ProductCategoryMapItem>({
    name: "",
    unit: "",
    status: true,
    category: "items",
    description: "",
  });

  useEffect(() => {
    if (settings?.productCategoryMapping) {
      setCategoryMappings(settings.productCategoryMapping);
    }
  }, [settings]);

  const availableSpecs = specificationTypes
    ? Object.keys(specificationTypes)
    : [];

  const handleMappingChange = (index: number, value: string) => {
    const updated = [...categoryMappings];
    updated[index].unit = value;
    setCategoryMappings(updated);
  };

  const handleAddClick = () => {
    setIsAdding(true);
    setNewMapping({
      name: "",
      unit: availableSpecs[0] || "",
      status: true,
      category: "items",
      description: "",
    });
  };

  const handleCancelAdd = () => {
    setIsAdding(false);
  };

  const handleSaveAdd = () => {
    if (!newMapping.name || !newMapping.unit) return;

    createProductMaster(newMapping);
  };

  const handleSaveSettings = () => {
    onSave({ productCategoryMapping: categoryMappings });

    categoryMappings.forEach((item) => {
      if (item.id) updateProductMaster(item);
    });
  };

  const renderAddRow = () => (
    <Box className="mapping-row add-row">
      <TextField
        variant="outlined"
        size="small"
        placeholder="Enter Product Name"
        className="category-input"
        value={newMapping.name}
        onChange={(e) => setNewMapping({ ...newMapping, name: e.target.value })}
      />

      <Box className="spec-select-container">
        <FormControl size="small" fullWidth>
          <Select
            value={newMapping.unit}
            onChange={(e: SelectChangeEvent) =>
              setNewMapping({ ...newMapping, unit: e.target.value })
            }
          >
            {availableSpecs.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <IconButton
          size="small"
          onClick={handleSaveAdd}
          className="action-icon save"
        >
          <CheckIcon />
        </IconButton>

        <IconButton
          size="small"
          onClick={handleCancelAdd}
          className="action-icon cancel"
        >
          <CloseIcon />
        </IconButton>
      </Box>
    </Box>
  );

  return (
    <Card className="map-outer-card">
      <Box className="map-inner-box">
        <Box className="map-card-header">
          <Typography variant="h6">
            Map Categories to Specification Types
          </Typography>
        </Box>

        <Box className="map-card-content">
          {categoryMappings.map((mapping, index) => (
            <React.Fragment key={mapping.id || index}>
              <Box className="mapping-row">
                <Typography variant="body1" className="category-name">
                  {mapping.name}
                </Typography>

                <Box className="spec-select-container">
                  <FormControl size="small">
                    <Select
                      value={mapping.unit}
                      onChange={(e: SelectChangeEvent) =>
                        handleMappingChange(index, e.target.value)
                      }
                    >
                      {availableSpecs.map((option) => (
                        <MenuItem key={option} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {index < categoryMappings.length - 1 && (
                <Divider className="map-divider" />
              )}
            </React.Fragment>
          ))}

          {isAdding && renderAddRow()}
        </Box>
      </Box>

      {!isAdding && (
        <Box className="map-card-add-button-container">
          <Button
            variant="contained"
            className="save-settings-button"
            onClick={handleSaveSettings}
            startIcon={<CheckIcon />}
          >
            Save
          </Button>

          <Button
            variant="outlined"
            className="add-mapping-button"
            onClick={handleAddClick}
            startIcon={<AddIcon />}
          >
            Add
          </Button>
        </Box>
      )}
    </Card>
  );
};

export default MapCategoriesCard;
