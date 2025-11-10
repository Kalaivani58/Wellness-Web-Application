import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Checkbox,
  Divider,
  FormControlLabel,
  Grid,
  Typography,
  Button,
  IconButton,
  Modal,
  TextField,
  List,
  ListItem,
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  CreateOutlined as EditIcon,
  Close as CloseIcon,
  Check as CheckIcon,
} from '@mui/icons-material';
import './SpecificationTypesCard.scss';
import { InventorySettingsData } from '../InventorySettings';

export interface SpecOption {
  name: string;
  checked: boolean;
}

export interface SpecType {
  id: string;
  name: string;
  options: SpecOption[];
}

const emptySpec: SpecType = { id: '', name: '', options: [] };

interface SpecTypeModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (specData: SpecType) => void;
  specData: SpecType | null;
}

const SpecTypeModal: React.FC<SpecTypeModalProps> = ({
  open,
  onClose,
  onSave,
  specData,
}) => {
  const [currentSpec, setCurrentSpec] = useState<SpecType>(
    specData ? { ...specData } : emptySpec
  );
  const [newOption, setNewOption] = useState('');
  const [showAddOptionInput, setShowAddOptionInput] = useState(false);

  useEffect(() => {
    setCurrentSpec(specData ? { ...specData } : emptySpec);
    setShowAddOptionInput(false);
    setNewOption('');
  }, [specData, open]);

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentSpec({ ...currentSpec, name: event.target.value });
  };

  const handleOptionChange = (index: number, checked: boolean) => {
    const updatedOptions = [...currentSpec.options];
    updatedOptions[index].checked = checked;
    setCurrentSpec({ ...currentSpec, options: updatedOptions });
  };

  const handleSaveNewOption = () => {
    if (newOption.trim() !== '') {
      const newSpecOption: SpecOption = { name: newOption.trim(), checked: true };
      setCurrentSpec({
        ...currentSpec,
        options: [...currentSpec.options, newSpecOption],
      });
      setNewOption('');
      setShowAddOptionInput(false);
    }
  };

  const handleSave = () => {
    onSave(currentSpec);
  };

  return (
    <Modal open={open} onClose={onClose} className="spec-modal-backdrop">
      <Box className="spec-modal-box">
        <IconButton onClick={onClose} className="spec-modal-close-button">
          <CloseIcon />
        </IconButton>

        <Box className="spec-modal-top-section">
          <Box className="spec-modal-header">
            <Typography
              variant="h6"
              className="spec-modal-header-field"
            >
              Field
            </Typography>
            <Typography
              variant="h6"
              className="spec-modal-header-input"
            >
              Input
            </Typography>
          </Box>

          <Box className="spec-modal-field-row">
            <Typography className="spec-modal-field-label">
              Specification Type
            </Typography>
            <TextField
              placeholder="Enter"
              variant="outlined"
              fullWidth
              value={currentSpec.name}
              onChange={handleNameChange}
              className="spec-modal-field-input-text-field"
              size="small"
            />
          </Box>
        </Box>

        <Box className="spec-modal-options-card-wrapper">
          <Card className="spec-modal-options-section">
            <Box className="spec-options-header">
              <Typography variant="h6" className="spec-options-header-title">
                {currentSpec.name || 'Options'}
              </Typography>
            </Box>
            <List className="spec-options-list">
              {currentSpec.options.map((option, index) => (
                <React.Fragment key={index}>
                  <ListItem className="spec-options-list-item">
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={option.checked}
                          onChange={(e) =>
                            handleOptionChange(index, e.target.checked)
                          }
                          className="spec-modal-custom-checkbox"
                        />
                      }
                      label={option.name}
                    />
                  </ListItem>
                  {index < currentSpec.options.length - 1 && (
                    <Divider className="spec-option-item-divider" />
                  )}
                </React.Fragment>
              ))}
            </List>
            <Box className="spec-add-option-row">
              {showAddOptionInput ? (
                <TextField
                  variant="outlined"
                  size="small"
                  placeholder="Add option"
                  fullWidth
                  value={newOption}
                  onChange={(e) => setNewOption(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSaveNewOption()}
                  autoFocus
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Button
                          onClick={handleSaveNewOption}
                          className="spec-add-option-button-bordered"
                        >
                          Save
                        </Button>
                      </InputAdornment>
                    ),
                  }}
                  className="spec-add-option-input"
                />
              ) : (
                <Button
                  onClick={() => setShowAddOptionInput(true)}
                  className="spec-add-option-button-bordered"
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              )}
            </Box>
          </Card>
        </Box>
        <Box className="spec-modal-footer">
          <Button
            onClick={handleSave}
            variant="contained"
            className="spec-modal-save-button"
            endIcon={<CheckIcon />}
          >
            Save
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

interface SpecificationTypesCardProps {

  settings: SpecType[] | undefined;
  onSave: (data: Partial<InventorySettingsData>) => void;
  setSpecificationTypesParent: (specTypes: SpecType[]) => void;
}

const SpecificationTypesCard: React.FC<SpecificationTypesCardProps> = ({
  settings,
  onSave,
  setSpecificationTypesParent,
}) => {
  const [specTypes, setSpecTypes] = useState<SpecType[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentSpec, setCurrentSpec] = useState<SpecType | null>(null);

  useEffect(() => {
    // FIX 2: Check for 'settings' directly, as it *is* the array
    if (settings) {
      setSpecTypes(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (typeof setSpecificationTypesParent === 'function') {
      setSpecificationTypesParent(specTypes);
    }
  }, [specTypes, setSpecificationTypesParent]);

  const handleOpenAddModal = () => {
    setCurrentSpec(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (spec: SpecType) => {
    setCurrentSpec(spec);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleSaveModal = (specData: SpecType) => {
    let updatedSpecTypes: SpecType[];
    if (specData.id && specTypes.find((spec) => spec.id === specData.id)) {
      updatedSpecTypes = specTypes.map((spec) =>
        spec.id === specData.id ? specData : spec
      );
    } else {
      const newId = specData.id || `spec-${Date.now()}`;
      updatedSpecTypes = [
        ...specTypes,
        { ...specData, id: newId },
      ];
    }
    setSpecTypes(updatedSpecTypes);


    onSave({ specificationTypes: updatedSpecTypes });
    handleCloseModal();
  };

  return (
    <>
      <Card className="spec-outer-card">
        <Box className="spec-inner-box">
          <Box className="spec-card-header">
            <Typography variant="h6" className="spec-header-title">
              Define Specification Types
            </Typography>
          </Box>
          <Box className="spec-card-content">
            {specTypes.map((spec, index) => (
              <React.Fragment key={spec.id}>
                <Box className="spec-row">
                  <Typography variant="body1" className="spec-label">
                    {spec.name}
                  </Typography>
                  <Box className="spec-options-container">
                    <Grid container spacing={1} className="spec-options-grid">
                      {spec.options.map((option, index) => (
                        <Grid item xs={6} key={index}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={option.checked}
                                className="custom-checkbox"
                                size="small"
                              />
                            }
                            label={option.name}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                  <Box className="spec-edit-action">
                    <IconButton onClick={() => handleOpenEditModal(spec)}>
                      <EditIcon />
                    </IconButton>
                  </Box>
                </Box>
                {index < specTypes.length - 1 && (
                  <Divider className="spec-divider" />
                )}
              </React.Fragment>
            ))}
          </Box>
        </Box>

        <Box className="spec-card-add-button-container">
          <Button
            variant="contained"
            className="add-spec-button"
            onClick={handleOpenAddModal}
          >
            Add +
          </Button>
        </Box>
      </Card>

      <SpecTypeModal
        open={modalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveModal}
        specData={currentSpec}
      />
    </>
  );
};

export default SpecificationTypesCard;