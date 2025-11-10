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

const defaultCategoryMappings = [
  { category: 'T-Shirts', spec: 'Size' },
  { category: 'Protein Powders', spec: 'Unit' },
  { category: 'Water Bottles', spec: 'Volume' },
];

interface Mapping {
  category: string;
  spec: string;
}

interface MapCategoriesCardProps {
  settings: any;
  specificationTypes: SpecType[] | undefined;
  onSave: (data: Partial<InventorySettingsData>) => void;
}

const MapCategoriesCard: React.FC<MapCategoriesCardProps> = ({
  settings,
  specificationTypes,
  onSave,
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
      setCategoryMappings([...categoryMappings, newMapping]);
      setIsAdding(false);
    }
  };

  const handleSaveSettings = () => {
    onSave({ mappings: categoryMappings });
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
    <Card className="map-outer-card">
      <Box className="map-inner-box">
        <Box className="map-card-header">
          <Typography variant="h6">
            Map Categories to Specification Types
          </Typography>
        </Box>
        <Box className="map-card-content">
          {categoryMappings.map((mapping, index) => (
            <React.Fragment key={index}>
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
  );
};

export default MapCategoriesCard;