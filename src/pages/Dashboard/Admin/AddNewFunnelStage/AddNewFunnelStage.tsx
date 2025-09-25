import React, { useEffect, useState } from "react";
import {
  Modal,
  TextField,
  Button,
  IconButton,
  Typography,
  Box,
  InputAdornment,
  FormControl,
  InputLabel,
  MenuItem,
  FormHelperText,
  Select,
} from "@mui/material";
import { Close, Send } from "@mui/icons-material";
import "./AddNewFunnelStage.scss";
import { apiPost, apiGet, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";

interface AddNewFunnelStageProps {
  open: boolean;
  onClose: () => void;
  onCreate: () => void;
  totalStages: number;
  branchId: number | null;
  stageId?: number;
}

const AddNewFunnelStage: React.FC<AddNewFunnelStageProps> = ({
  open,
  onClose,
  onCreate,
  totalStages,
  stageId,
  branchId,
}) => {
  const [stageName, setStageName] = useState("");
  const [position, setPosition] = useState("");
  const [checklistItem, setChecklistItem] = useState("");
  const [checklist, setChecklist] = useState<string[]>([]);
  const [errors, setErrors] = useState<{
    stageName?: string;
    checklist?: string;
    position?: string;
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
    let tempErrors: {
      stageName?: string;
      checklist?: string;
      position?: string;
    } = {};
    if (!stageName.trim()) tempErrors.stageName = "Stage name is required";
    if (!position) tempErrors.position = "Stage Postion is required";
    if (checklist.length === 0)
      tempErrors.checklist = "At least one checklist item is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  useEffect(() => {
    if (stageId) {
      apiGet(`${API.GET_FUNNEL_STAGE_INFO}/${stageId}`)
        .then((data) => {
          if (data.status.code === 1000) {
            const stage = data.data.stage;
            setStageName(stage.name);
            setPosition(String(stage.position));
            setChecklist(stage.checklists);
          } else {
            showAlert(
              data.status.message ||
                "Unexpected error occurred while fetching funnel stage",
              "error"
            );
          }
        })
        .catch(() => {
          showAlert("Failed to fetch funnel stage. Please try again.", "error");
        });
    }
  }, [stageId]);

  const handleSave = () => {
    if (validate()) {
      if (stageId) {
        handleUpdateFunnelStage();
      } else {
        handleCreateFunnelStage();
      }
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
      position: Number(position),
      checklists: checklist.map((item) => item.trim()),
      branchId: branchId,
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

  const handleUpdateFunnelStage = () => {
    apiPut(`${API.UPDATE_FUNNEL_STAGE}/${stageId}`, {
      name: stageName.trim(),
      position: Number(position),
      checklists: checklist.map((item) => item.trim()),
    })
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Funnel stage updated successfully!", "success");
          onClose();
          onCreate();
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while updating funnel stage",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to update funnel stage. Please try again.", "error");
      });
  };

  return (
    <Box>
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

          <FormControl fullWidth error={!!errors.position}>
            <InputLabel>
              Position <span>*</span>
            </InputLabel>
            <Select
              value={position}
              label="Position"
              onChange={(e) => {
                setPosition(e.target.value);
                setErrors({ ...errors, position: "" });
              }}
              required
            >
              {(stageId
                ? [...Array(totalStages + 1).keys()].slice(1)
                : [...Array(totalStages + 2).keys()].slice(1)
              ).map((num) => (
                <MenuItem key={num} value={num}>
                  {num}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>{errors.position}</FormHelperText>
          </FormControl>

          <Typography className="field-label">Checklist Items</Typography>
          <Box className="checklist-items-container">
            <TextField
              size="small"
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
                      <IconButton
                        onClick={handleAddChecklist}
                        sx={{
                          color: "#2ead84",
                        }}
                      >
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
          </Box>

          <Box className="modal-actions">
            <Button variant="outlined" className="cancel-btn" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="contained"
              className="save-button"
              onClick={handleSave}
            >
              {stageId ? "Update" : "Add"}
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default AddNewFunnelStage;
