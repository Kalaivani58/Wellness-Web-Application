import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import {
  CreateOutlined as EditIcon,
  Close as CloseIcon,
  Check as CheckIcon,
} from "@mui/icons-material";
import {
  InventorySettingsPayload,
  InventorySettingsData,
  ProductSpecifications,
} from "../InventorySettings";
import "./SpecificationTypesCard.scss";

interface SpecTypeModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: ProductSpecifications) => void;
  specName: string | null;
  options: { [key: string]: boolean } | null;
}

const SpecTypeModal: React.FC<SpecTypeModalProps> = ({
  open,
  onClose,
  onSave,
  specName,
  options,
}) => {
  const [name, setName] = useState(specName || "");
  const [specOptions, setSpecOptions] = useState<{ [key: string]: boolean }>(
    options || {}
  );
  const [newOption, setNewOption] = useState("");

  useEffect(() => {
    setName(specName || "");
    setSpecOptions(options || {});
    setNewOption("");
  }, [specName, options]);

  const handleOptionCheck = (opt: string, value: boolean) => {
    setSpecOptions({
      ...specOptions,
      [opt]: value,
    });
  };

  const handleAddOption = () => {
    if (!newOption.trim()) return;
    setSpecOptions({
      ...specOptions,
      [newOption.trim()]: true,
    });
    setNewOption("");
  };

  const handleSave = () => {
    onSave({
      [name]: specOptions,
    });
  };

  return (
    <Modal open={open} onClose={onClose} className="spec-modal-backdrop">
      <Box className="spec-modal-box">
        <IconButton onClick={onClose} className="spec-modal-close-button">
          <CloseIcon />
        </IconButton>

        <Typography variant="h6">Edit Specification Type</Typography>

        <Box mt={2}>
          <TextField
            fullWidth
            label="Specification Type Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Box>

        <Box mt={3}>
          <Card>
            <List>
              {Object.entries(specOptions).map(([option, checked], i) => (
                <React.Fragment key={option}>
                  <ListItem>
                    <FormControlLabel
                      control={
                        <Checkbox
                          className="spec-modal-custom-checkbox"
                          checked={checked}
                          onChange={(e) =>
                            handleOptionCheck(option, e.target.checked)
                          }
                        />
                      }
                      label={option}
                    />
                  </ListItem>
                  {i < Object.keys(specOptions).length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>

            <Box p={2}>
              <TextField
                fullWidth
                placeholder="Add option"
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddOption()}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button onClick={handleAddOption} className="spec-input-add-button">Add</Button>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Card>
        </Box>

        <Box mt={3}>
          <Button
            variant="contained"
            fullWidth
            onClick={handleSave}
            startIcon={<CheckIcon />}
            className="spec-modal-save-button"
          >
            Save
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

interface SpecificationTypesCardProps {
  settings: InventorySettingsData["defineSpecificationTypes"] | undefined;
  onSave: (data: Partial<InventorySettingsPayload>) => void;
}

const SpecificationTypesCard: React.FC<SpecificationTypesCardProps> = ({
  settings,
  onSave,
}) => {
  const [specTypes, setSpecTypes] = useState<ProductSpecifications>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSpecName, setSelectedSpecName] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<{
    [key: string]: boolean;
  } | null>(null);

  useEffect(() => {
    if (settings) setSpecTypes(settings.productSpecifications);
  }, [settings]);

  const openAddModal = () => {
    setSelectedSpecName("");
    setSelectedOptions({});
    setModalOpen(true);
  };

  const openEditModal = (spec: string) => {
    setSelectedSpecName(spec);
    setSelectedOptions(specTypes[spec]);
    setModalOpen(true);
  };

  const handleSaveModal = (updated: ProductSpecifications) => {
    const newSpecName = Object.keys(updated)[0];
    const newOptions = updated[newSpecName];

    const updatedSpecs = { ...specTypes };
    delete updatedSpecs[selectedSpecName || ""];

    updatedSpecs[newSpecName] = newOptions;

    setSpecTypes(updatedSpecs);
    onSave({
      productSpecifications: updatedSpecs,
    });
    setModalOpen(false);
  };

  return (
    <>
      <Card className="spec-outer-card">
        <Box className="spec-inner-box">
          <Box className="spec-card-header">
            <Typography variant="h6" className="spec-header-title">Define Specification Types</Typography>
          </Box>

          <Box className="spec-card-content">
            {Object.entries(specTypes).map(([specName, options], index) => (
              <React.Fragment key={specName}>
                <Box className="spec-row">
                  <Typography className="spec-label">{specName}</Typography>

                  <Box className="spec-options-container">
                    <Grid container spacing={1}>
                      {Object.entries(options).map(([optionName, checked]) => (
                        <Grid item xs={6} key={optionName}>
                          <FormControlLabel
                            control={<Checkbox checked={checked} className="custom-checkbox" />}
                            label={optionName}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Box>

                  <IconButton onClick={() => openEditModal(specName)}>
                    <EditIcon />
                  </IconButton>
                </Box>

                {index < Object.keys(specTypes).length - 1 && (
                  <Divider className="spec-divider" />
                )}
              </React.Fragment>
            ))}
          </Box>
        </Box>

        <Box className="spec-card-add-button-container">
          <Button variant="contained" onClick={openAddModal} className="add-spec-button">
            Add +
          </Button>
        </Box>
      </Card>

      <SpecTypeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveModal}
        specName={selectedSpecName}
        options={selectedOptions}
      />
    </>
  );
};

export default SpecificationTypesCard;