import React, { useState } from "react";
import {
  Modal,
  TextField,
  Button,
  IconButton,
  Typography,
  Box,
  InputAdornment,
} from "@mui/material";
import { Close, Send } from "@mui/icons-material";
import "./AddNewFunnelStage.scss";
import { apiPost } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";

interface AddNewFunnelStageProps {
  open: boolean;
  onClose: () => void;
  position: number | null;
  onCreate: () => void;
}

const AddNewFunnelStage: React.FC<AddNewFunnelStageProps> = ({
  open,
  onClose,
  position,
  onCreate,
}) => {
  const [stageName, setStageName] = useState("");
  const [checklistItem, setChecklistItem] = useState("");
  const [checklist, setChecklist] = useState<string[]>([]);
  const [errors, setErrors] = useState<{
    stageName?: string;
    checklist?: string;
  }>({});

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const validate = () => {
    let tempErrors: { stageName?: string; checklist?: string } = {};
    if (!stageName.trim()) tempErrors.stageName = "Stage name is required";
    if (checklist.length === 0)
      tempErrors.checklist = "At least one checklist item is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      // console.log("Saving:", { stageName, checklist });
      handleCreateFunnelStage();
    }
  };

  const handleAddChecklist = () => {
    if (checklistItem.trim()) {
      setChecklist([...checklist, checklistItem.trim()]);
      setChecklistItem("");
      setErrors((prev) => ({ ...prev, checklist: "" }));
    }
  };

  const handleRemoveChecklist = (index: number) => {
    setChecklist(checklist.filter((_, i) => i !== index));
  };

  const handleCreateFunnelStage = () => {
    apiPost(API.CREATE_FUNNEL_STAGE, {
      name: stageName.trim(),
      position,
      checklists: checklist.map((item) => item.trim()),
    })
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Funnel stage created successfully!", "success");
          onClose();
          onCreate();
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while creating funnel stage",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to create funnel stage. Please try again.", "error");
      });
  };

  return (
    <div>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Modal open={open} onClose={onClose} className="modal-container">
        <Box className="modal-content">
          <Box className="modal-header">
            <Typography variant="h6">Add New Funnel Stage</Typography>
            <IconButton onClick={onClose}>
              <Close />
            </IconButton>
          </Box>

          <TextField
            fullWidth
            label="Stage name"
            value={stageName}
            onChange={(e) => {
              setStageName(e.target.value);
              setErrors({ ...errors, stageName: "" });
            }}
            required
            error={!!errors.stageName}
            helperText={errors.stageName}
          />

          <Typography className="field-label">Checklist Items</Typography>
          <TextField
            fullWidth
            placeholder="Type an item..."
            value={checklistItem}
            onChange={(e) => setChecklistItem(e.target.value)}
            autoComplete="off"
            error={!!errors.checklist}
            helperText={errors.checklist}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton color="secondary" onClick={handleAddChecklist}>
                      <Send />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Box className="checklist-container">
            {checklist.length > 0 ? (
              checklist.map((item, index) => (
                <Box key={index} className="checklist-item">
                  <Typography>{item}</Typography>
                  <IconButton
                    size="small"
                    onClick={() => handleRemoveChecklist(index)}
                  >
                    <Close />
                  </IconButton>
                </Box>
              ))
            ) : (
              <Typography className="no-checklist">
                No checklist item added
              </Typography>
            )}
          </Box>

          <Box className="modal-actions">
            <Button variant="outlined" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="contained"
              className="save-button"
              onClick={handleSave}
            >
              Add
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default AddNewFunnelStage;
