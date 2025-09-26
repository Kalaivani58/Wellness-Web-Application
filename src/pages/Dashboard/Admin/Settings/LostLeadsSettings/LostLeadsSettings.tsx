import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import "./LostLeadsSettings.scss";
import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
} from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import CustomAlert from "../../../../../components/Alert/CustomAlert";

type LostLeadsSettingsProps = {
  branchId: number | null;
};

interface ChecklistItem {
  id: number;
  itemName: string;
  isActive: boolean;
  branchId: number;
  createdBy: number;
}

const LostLeadsSettings: React.FC<LostLeadsSettingsProps> = ({ branchId }) => {
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([
    {
      id: 1,
      itemName: "Contact customer within 24 hours",
      isActive: true,
      branchId: 1,
      createdBy: 1,
    },
    {
      id: 2,
      itemName: "Send follow-up email with alternative offers",
      isActive: true,
      branchId: 1,
      createdBy: 1,
    },
    {
      id: 3,
      itemName: "Schedule callback at customer's preferred time",
      isActive: false,
      branchId: 1,
      createdBy: 1,
    },
    {
      id: 4,
      itemName: "Send SMS with discount code",
      isActive: true,
      branchId: 1,
      createdBy: 1,
    },
    {
      id: 5,
      itemName: "Update lead status in CRM",
      isActive: true,
      branchId: 1,
      createdBy: 1,
    },
  ]);

  const [isAddingNewItem, setIsAddingNewItem] = useState(false);
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [itemName, setItemName] = useState("");
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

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

  const fetchChecklistItems = () => {
    console.log("Mock: Fetching checklist items");
  };

  const handleAddItem = () => {
    if (!itemName.trim()) {
      showAlert("Please enter an item name", "warning");
      return;
    }

    setTimeout(() => {
      const newItem: ChecklistItem = {
        id: Math.max(...checklistItems.map((item) => item.id)) + 1,
        itemName: itemName.trim(),
        branchId: branchId || 1,
        isActive: true,
        createdBy: 1,
      };

      setChecklistItems((prev) => [...prev, newItem]);
      showAlert("Checklist item added successfully", "success");
      setIsAddingNewItem(false);
      setItemName("");
    }, 500);
  };

  const handleEditItem = () => {
    if (!itemName.trim() || !selectedItemId) {
      showAlert("Please enter an item name", "warning");
      return;
    }

    setTimeout(() => {
      setChecklistItems((prev) =>
        prev.map((item) =>
          item.id === selectedItemId
            ? { ...item, itemName: itemName.trim() }
            : item
        )
      );
      showAlert("Checklist item updated successfully", "success");
      setIsEditingItem(false);
      setItemName("");
      setSelectedItemId(null);
    }, 500);
  };

  const handleDeleteItem = () => {
    if (!selectedItemId) return;

    setTimeout(() => {
      setChecklistItems((prev) =>
        prev.filter((item) => item.id !== selectedItemId)
      );
      showAlert("Checklist item deleted successfully", "success");
      setOpenDeleteDialog(false);
      setSelectedItemId(null);
    }, 500);
  };

  const handleToggleActive = (itemId: number, isActive: boolean) => {
    setTimeout(() => {
      setChecklistItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, isActive: !isActive } : item
        )
      );
    }, 300);
  };

  const openEditDialog = (item: ChecklistItem) => {
    setSelectedItemId(item.id);
    setItemName(item.itemName);
    setIsEditingItem(true);
  };

  const openDeleteConfirmation = (itemId: number) => {
    setSelectedItemId(itemId);
    setOpenDeleteDialog(true);
  };

  const resetDialogStates = () => {
    setIsAddingNewItem(false);
    setIsEditingItem(false);
    setItemName("");
    setSelectedItemId(null);
  };

  useEffect(() => {
    fetchChecklistItems();
  }, [branchId]);

  return (
    <Box className="lost-leads-settings-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="lost-leads-settings-content">
        <Card className="lost-leads-card">
          <CardContent>
            <Typography className="card-title">
              Re-Engagement Checklist
            </Typography>
            <Box className="checklist-table">
              <Box className="table-header">
                <Typography className="header-cell">Checklist Item</Typography>
                <Typography className="header-cell">Active Status</Typography>
              </Box>
              <Box className="table-body">
                {checklistItems.length === 0 ? (
                  <Box className="empty-state">
                    <Typography>
                      No checklist items found. Add your first item!
                    </Typography>
                  </Box>
                ) : (
                  checklistItems.map((item, index) => (
                    <Box key={item.id} className="table-row">
                      <Typography
                        className="table-cell item-name"
                        onClick={() => openEditDialog(item)}
                      >
                        {item.itemName}
                      </Typography>
                      <Box className="table-cell switch-cell">
                        <Switch
                          checked={item.isActive}
                          onChange={() =>
                            handleToggleActive(item.id, item.isActive)
                          }
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#2ead84",
                            },
                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                              {
                                backgroundColor: "#2ead84",
                              },
                          }}
                        />
                      </Box>
                    </Box>
                  ))
                )}
              </Box>
            </Box>
            <Button
              className="add-btn"
              onClick={() => setIsAddingNewItem(true)}
            >
              Add +
            </Button>
          </CardContent>
        </Card>
      </Box>

      <Dialog
        open={isAddingNewItem}
        onClose={resetDialogStates}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add New Checklist Item</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Item Name"
            fullWidth
            variant="outlined"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Enter checklist item name"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={resetDialogStates}>Cancel</Button>
          <Button onClick={handleAddItem} variant="contained">
            Add Item
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isEditingItem}
        onClose={resetDialogStates}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Checklist Item</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Item Name"
            fullWidth
            variant="outlined"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Enter checklist item name"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={resetDialogStates}>Cancel</Button>
          <Button onClick={handleEditItem} variant="contained">
            Update Item
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        maxWidth="sm"
      >
        <DialogTitle>Delete Checklist Item</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this checklist item? This action
            cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteItem} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LostLeadsSettings;
