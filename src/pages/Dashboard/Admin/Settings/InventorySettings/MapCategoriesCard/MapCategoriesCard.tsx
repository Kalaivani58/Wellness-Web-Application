import React, { useState, useEffect } from 'react';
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
} from '@mui/material';
import {
  Add as AddIcon,
  Close as CloseIcon,
  Check as CheckIcon,
} from '@mui/icons-material';
import './MapCategoriesCard.scss';
import { InventorySettingsData } from '../InventorySettings';
import { SpecType } from '../SpecificationTypesCard/SpecificationTypesCard';
// Removed internal API imports

const defaultCategoryMappings = [
  { id: 1, category: 'T-Shirts', spec: 'Size' },
  { id: 2, category: 'Protein Powders', spec: 'Unit' },
  { id: 3, category: 'Water Bottles', spec: 'Volume' },
];

interface Mapping {
  category: string;
  spec: string;
  id?: number; 
}

interface MapCategoriesCardProps {
  settings: any;
  specificationTypes: SpecType[] | undefined;
  onSave: (data: Partial<InventorySettingsData>) => void;
  branchId: number; 
  createProductMaster: (productData: Mapping, callback: () => void) => void; 
  updateProductMaster: (productData: Mapping) => void; 
}

const MapCategoriesCard: React.FC<MapCategoriesCardProps> = ({
  settings,
  specificationTypes,
  onSave,
  branchId, 
  createProductMaster, 
  updateProductMaster, 
}) => {
  const [categoryMappings, setCategoryMappings] =
    useState<Mapping[]>(defaultCategoryMappings);
  const [isAdding, setIsAdding] = useState(false);
  const [newMapping, setNewMapping] = useState<Mapping>({
    category: '',
    spec: '',
  });



  useEffect(() => {
    if (settings?.mappings) {
      setCategoryMappings(settings.mappings);
    }
  }, [settings]);

  const availableSpecs =
    specificationTypes?.map((specType) => specType.name) || [];

 

  const handleMappingChange = (index: number, value: string) => {
    const updatedMappings = [...categoryMappings];
    updatedMappings[index].spec = value;
    setCategoryMappings(updatedMappings);

  };

  const handleAddClick = () => {
    setIsAdding(true);
    setNewMapping({ category: '', spec: availableSpecs[0] || '' });
  };

  const handleCancelAdd = () => {
    setIsAdding(false);
  };

  const handleSaveAdd = () => {
    if (newMapping.category && newMapping.spec) {

      createProductMaster(newMapping, () => {
        setIsAdding(false);
        setNewMapping({ category: '', spec: '' }); 
      });
    } else {

      createProductMaster(newMapping, () => {});
    }
  };

  const handleSaveSettings = () => {

    onSave({ mappings: categoryMappings });

    categoryMappings.forEach(mapping => {
      if (mapping.id) {
        updateProductMaster(mapping);
      }
    });
  };

  const renderAddRow = () => (
    <Box className="mapping-row add-row">
      <TextField
        variant="outlined"
        size="small"
        placeholder="Enter Category Name"
        className="category-input"
        value={newMapping.category}
        onChange={(e) =>
          setNewMapping({ ...newMapping, category: e.target.value })
        }
      />
      <Box className="spec-select-container">
        <FormControl size="small" fullWidth className="spec-select">
          <Select
            value={newMapping.spec}
            onChange={(e: SelectChangeEvent) =>
              setNewMapping({ ...newMapping, spec: e.target.value })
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
    <>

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
                    {mapping.category}
                  </Typography>
                  <Box className="spec-select-container">
                    <FormControl size="small" className="spec-select-form">
                      <Select
                        value={mapping.spec}
                        onChange={(e: SelectChangeEvent) =>
                          handleMappingChange(index, e.target.value)
                        }
                        className="spec-select-existing"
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
    </>
  );
};

export default MapCategoriesCard;