import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  IconButton,
  DialogActions,
  Button,
  Box,
} from "@mui/material";
import { apiPost, apiGet, apiPut } from "../../../../services/ApiServices";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import CloseIcon from "@mui/icons-material/Close";
import * as API from "../../../../constants/api";
import "./AddNewGoody.scss";

interface AddNewGoodyProps {
  open: boolean;
  onClose: () => void;
  onCreate: () => void;
  branchId: number | null;
  goodyId?: number;
}

const AddNewGoody: React.FC<AddNewGoodyProps> = ({
  open,
  onClose,
  onCreate,
  branchId,
  goodyId,
}) => {
  const [goodyName, setGoodyName] = useState<string>("");
  const [error, setError] = useState<string>("");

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

  const handleSave = () => {
    if (!goodyName.trim()) {
      setError("Goody name is required.");
      return;
    } else {
      if (goodyId) {
        handleUpdateGoody();
      } else {
        handleCreateGoody();
      }
    }
  };

  useEffect(() => {
    if (goodyId) {
      getGoodyData(goodyId);
    } else {
      setGoodyName("");
    }
  }, [goodyId]);

  const handleCreateGoody = () => {
    apiPost(API.CREATE_GOODY, {
      goodyName: goodyName.trim(),
      branchId: branchId,
    })
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Goody created successfully!", "success");
          onClose();
          onCreate();
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while creating goody",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to create goody. Please try again.", "error");
      });
  };

  const handleUpdateGoody = () => {
    apiPut(`${API.UPDATE_GOODY}/${goodyId}`, {
      goodyName: goodyName.trim(),
    })
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Goody updated successfully!", "success");
          onClose();
          onCreate();
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while updating goody",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to update goody. Please try again.", "error");
      });
  };

  const getGoodyData = (goodyId: number) => {
    apiGet(`${API.GET_GOODY_BY_ID}/${goodyId}`)
      .then((data) => {
        if (data.status.code === 1000) {
          const goody = data.data.goody;
          setGoodyName(goody.goodyName);
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while fetching goody",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to fetch goody. Please try again.", "error");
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
      <Dialog open={open} onClose={onClose} className="goody-modal">
        <DialogTitle>
          Add Goody
          <IconButton className="close-icon" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <TextField
            label="Goody Name"
            fullWidth
            value={goodyName}
            onChange={(e) => setGoodyName(e.target.value)}
            error={!!error}
            helperText={error}
            required
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} variant="outlined" className="cancel-btn">
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            className="add-button"
          >
            {goodyId ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AddNewGoody;
