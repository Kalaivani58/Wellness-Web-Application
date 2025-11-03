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
  ListItemText,
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  CreateOutlined as EditIcon,
  Close as CloseIcon,
  Check as CheckIcon,
} from '@mui/icons-material';
import './SpecificationTypesCard.scss';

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
  const [currentSpec, setCurrentSpec] = useState<SpecType>(emptySpec);
  const [newOptionName, setNewOptionName] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);

  useEffect(() => {
    if (open) {
      setCurrentSpec(
        specData
          ? (JSON.parse(JSON.stringify(specData)) as SpecType)
          : emptySpec
      );
      if (specData) {
        setCurrentSpec((prev) => ({ ...prev, name: specData.name }));
      } else {
        setCurrentSpec(emptySpec);
      }
      setNewOptionName('');
      setShowAddInput(false);
    }
  }, [specData, open]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentSpec({ ...currentSpec, name: e.target.value });
  };

  const handleNewOptionNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewOptionName(e.target.value);
  };

  const handleAddNewOption = () => {
    if (newOptionName.trim() === '') return;

    const newOption: SpecOption = {
      name: newOptionName.trim(),
      checked: true,
    };

    setCurrentSpec({
      ...currentSpec,
      options: [...currentSpec.options, newOption],
    });
    setNewOptionName('');
    setShowAddInput(false);
  };

  const handleToggleModalOption = (optionName: string) => {
    setCurrentSpec((prevSpec) => ({
      ...prevSpec,
      options: prevSpec.options.map((option) =>
        option.name === optionName
          ? { ...option, checked: !option.checked }
          : option
      ),
    }));
  };

  const handleSaveClick = () => {
    onSave(currentSpec);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="spec-modal-box">
        <IconButton className="modal-close-button" onClick={onClose}>
          <CloseIcon />
        </IconButton>

        <Box className="modal-top-section">
          <Box className="modal-header">
            <Typography className="modal-header-field">Field</Typography>
            <Typography className="modal-header-input">Input</Typography>
          </Box>

          <Box className="modal-field-row">
            <Typography className="modal-field-label">
              Specification Type
            </Typography>
            <TextField
              variant="outlined"
              size="small"
              placeholder="Enter"
              className="modal-field-input-text-field"
              value={currentSpec.name}
              onChange={handleNameChange}
            />
          </Box>
        </Box>

        <Box className="modal-options-card-wrapper">
          <Box className="modal-options-section">
            <Box className="options-header">
              <Typography className="options-header-title">
                {currentSpec.name}
              </Typography>
            </Box>
            <List dense className="options-list">
              {currentSpec.options.map((option, index) => (
                <React.Fragment key={option.name}>
                  <ListItem
                    className="options-list-item"
                    onClick={() => handleToggleModalOption(option.name)}
                    button
                  >
                    <Checkbox
                      className="custom-checkbox"
                      checked={option.checked}
                      tabIndex={-1}
                      disableRipple
                    />
                    <ListItemText primary={option.name} />
                  </ListItem>
                  {index < currentSpec.options.length - 1 && (
                    <Divider className="option-item-divider" />
                  )}
                </React.Fragment>
              ))}
            </List>
            <Box className="add-option-row">
              {showAddInput ? (
                <TextField
                  variant="outlined"
                  size="small"
                  placeholder="Add"
                  fullWidth
                  autoFocus
                  value={newOptionName}
                  onChange={handleNewOptionNameChange}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') handleAddNewOption();
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">+ </InputAdornment>
                    ),
                  }}
                />
              ) : (
                <Button
                  className="add-option-button-bordered"
                  variant="outlined"
                  fullWidth
                  onClick={() => setShowAddInput(true)}
                  startIcon={<AddIcon fontSize="small" />}
                >
                  Add
                </Button>
              )}
            </Box>
          </Box>
        </Box>

        <Box className="modal-footer">
          <Button
            variant="contained"
            className="save-button"
            startIcon={<CheckIcon />}
            onClick={handleSaveClick}
          >
            Save
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

const SpecificationTypesCard: React.FC = () => {
  const [specTypes, setSpecTypes] = useState<SpecType[]>([
    {
      id: '1',
      name: 'Size',
      options: [
        { name: 'S', checked: true },
        { name: 'M', checked: true },
        { name: 'L', checked: true },
        { name: 'XL', checked: true },
      ],
    },
    {
      id: '2',
      name: 'Unit',
      options: [
        { name: '500g', checked: true },
        { name: '1kg', checked: true },
        { name: '2kg', checked: false },
        { name: '3kg', checked: true },
      ],
    },
    {
      id: '3',
      name: 'Volume',
      options: [
        { name: '500ml', checked: true },
        { name: '1L', checked: true },
        { name: '2L', checked: true },
        { name: '3L', checked: false },
      ],
    },
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSpec, setEditingSpec] = useState<SpecType | null>(null);

  const handleOpenAddModal = () => {
    setEditingSpec(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (spec: SpecType) => {
    setEditingSpec(spec);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingSpec(null);
  };

  const handleSaveSpec = (specToSave: SpecType) => {
    if (editingSpec && editingSpec.id) {
      setSpecTypes((prevTypes) =>
        prevTypes.map((type) =>
          type.id === editingSpec.id ? { ...specToSave, id: type.id } : type
        )
      );
    } else {
      setSpecTypes((prevTypes) => [
        ...prevTypes,
        { ...specToSave, id: Date.now().toString() },
      ]);
    }
    handleCloseModal();
  };

  const renderSpecRow = (spec: SpecType) => (
    <Box className="spec-row" key={spec.id}>
      <Typography component="div" className="spec-label">
        {spec.name}
      </Typography>
      <Box className="spec-options-container">
        <Grid container>
          {spec.options.map((option) => (
            <Grid item xs={6} key={option.name}>
              <FormControlLabel
                control={
                  <Checkbox
                    className="custom-checkbox"
                    checked={option.checked}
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
  );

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
                {renderSpecRow(spec)}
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
        onSave={handleSaveSpec}
        specData={editingSpec}
      />
    </>
  );
};

export default SpecificationTypesCard;