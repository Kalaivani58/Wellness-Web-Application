import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Switch,
  Button,
  Box,
  Link,
  InputAdornment,
  Modal,
  Fade,
  Backdrop,
} from "@mui/material";
import searchGif from "../../../../../assets/media/gif/search.gif";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./PromotionalManagement.scss";
import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
} from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import { useDebounce } from "use-debounce";

interface VendorData {
  id: number;
  vendorName: string;
  contactPerson: string;
  contactInfo: string;
  mailId: string;
  suppliedItems: string[];
  status: boolean;
}

const initialVendorState: Omit<VendorData, "id"> = {
  vendorName: "",
  contactPerson: "",
  contactInfo: "",
  mailId: "",
  suppliedItems: [],
  status: true,
};

interface PromotionalManagementProps {
  branchId: number | null;
}

const AddVendorModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (vendor: VendorData) => void;
  vendorToEdit: VendorData | null;
}> = ({ open, onClose, onSave, vendorToEdit }) => {
  const [formData, setFormData] = useState<Omit<VendorData, "id"> | VendorData>(
    initialVendorState
  );
  const [suppliedItemsText, setSuppliedItemsText] = useState("");

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (vendorToEdit) {
      setFormData(vendorToEdit);
      setSuppliedItemsText(vendorToEdit.suppliedItems.join(", "));
    } else {
      setFormData(initialVendorState);
      setSuppliedItemsText("");
    }

    setErrors({});
  }, [vendorToEdit, open]);

  const validate = (): boolean => {
    const tempErrors: { [key: string]: string } = {};

    if (!formData.vendorName)
      tempErrors.vendorName = "Vendor name is required.";

    if (!formData.contactPerson)
      tempErrors.contactPerson = "Contact person is required.";

    if (!/^\d{10}$/.test(formData.contactInfo)) {
      tempErrors.contactInfo = "Contact number must be exactly 10 digits.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.mailId)) {
      tempErrors.mailId = " email format required.";
    }
    if (!suppliedItemsText.trim()) {
      tempErrors.suppliedItems = "Supplied items are required.";
    }
    setErrors(tempErrors);

    return Object.keys(tempErrors).length === 0;
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (value.trim() && errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    if (name === "contactInfo") {
      if (value.length > 10) {
        setErrors((prev) => ({
          ...prev,
          contactInfo: "Contact number must be exactly 10 digits.",
        }));
      } else {
        setErrors((prev) => {
          const newErrors = { ...prev };
          if (
            newErrors.contactInfo ===
            "Contact number must be exactly 10 digits."
          ) {
            delete newErrors.contactInfo;
          }
          return newErrors;
        });
      }
    }
  };

  const handleItemsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSuppliedItemsText(value);
    const items = value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item);
    setFormData((prev) => ({ ...prev, suppliedItems: items }));
    if (value.trim() && errors.suppliedItems) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.suppliedItems;
        return newErrors;
      });
    }
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, status: e.target.checked }));
  };

  const handleSave = () => {
    if (validate()) {
      const finalVendor: VendorData = {
        ...initialVendorState,
        ...formData,
        id: (formData as VendorData).id || Date.now(),
      };
      onSave(finalVendor);
    }
  };

  const isEditMode = vendorToEdit !== null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      slots={{ backdrop: Backdrop }}
      slotProps={{
        backdrop: { timeout: 500 },
      }}
    >
      <Fade in={open}>
        <Box className="modal-container-proman">
          <Card className="modal-card-proman">
            <Box className="modal-header-proman">
              <Typography variant="h6" className="modal-title-proman">
                {isEditMode ? "Edit Vendor" : "Add Vendor"}
              </Typography>
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
            <CardContent className="modal-card-content-proman">
              <Card className="inner-card-proman">
                <CardContent className="inner-card-content-proman">
                  <Box className="vendor-table-card-proman">
                    <Table className="vendor-modal-table-proman">
                      <TableHead>
                        <TableRow className="vendor-table-header-proman">
                          <TableCell>Vendor Name</TableCell>
                          <TableCell>Contact Person</TableCell>
                          <TableCell>Contact Info</TableCell>
                          <TableCell>Mail ID</TableCell>
                          <TableCell>
                            Supplied Items (comma-separated)
                          </TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow className="vendor-table-body-proman">
                          <TableCell>
                            <TextField
                              size="small"
                              name="vendorName"
                              value={formData.vendorName}
                              onChange={handleChange}
                              error={!!errors.vendorName}
                              helperText={errors.vendorName}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="contactPerson"
                              value={formData.contactPerson}
                              onChange={handleChange}
                              error={!!errors.contactPerson}
                              helperText={errors.contactPerson}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              className="contact-info-field-proman"
                              size="small"
                              name="contactInfo"
                              type="number"
                              value={formData.contactInfo}
                              onChange={handleChange}
                              error={!!errors.contactInfo}
                              helperText={errors.contactInfo}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="mailId"
                              type="email"
                              value={formData.mailId}
                              onChange={handleChange}
                              error={!!errors.mailId}
                              helperText={errors.mailId}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="suppliedItems"
                              value={suppliedItemsText}
                              onChange={handleItemsChange}
                              error={!!errors.suppliedItems}
                              helperText={errors.suppliedItems}
                            />
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={formData.status}
                              onChange={handleStatusChange}
                              name="status"
                            />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </Box>
                </CardContent>
                <Box className="modal-footer-proman">
                  <Button
                    variant="outlined"
                    onClick={onClose}
                    className="cancel-btn-proman"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    endIcon={<CheckCircleIcon />}
                    className="save-btn-proman"
                    onClick={handleSave}
                  >
                    {isEditMode ? "Update" : "Save"}
                  </Button>
                </Box>
              </Card>
            </CardContent>
          </Card>
        </Box>
      </Fade>
    </Modal>
  );
};

const DeleteConfirmationModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ open, onClose, onConfirm }) => (
  <Modal
    open={open}
    onClose={onClose}
    closeAfterTransition
    slots={{ backdrop: Backdrop }}
    slotProps={{ backdrop: { timeout: 500 } }}
  >
    <Fade in={open}>
      <Box className="modal-container-del-proman">
        <Card className="modal-card-del-proman">
          <Box className="modal-header-del-proman">
            <Typography variant="h6" className="modal-title-del-proman">
              Confirm Deletion
            </Typography>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          <CardContent>
            <Typography>
              Are you sure you want to delete this vendor?
            </Typography>
          </CardContent>
          <Box className="modal-footer-del-proman">
            <Button variant="outlined" onClick={onClose} className="cancel-btn-proman">
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              className="save-btn-proman"
              onClick={onConfirm}
            >
              Delete
            </Button>
          </Box>
        </Card>
      </Box>
    </Fade>
  </Modal>
);

const PromotionalManagement: React.FC<PromotionalManagementProps> = ({
  branchId,
}) => {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorData | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [vendorIdToDelete, setVendorIdToDelete] = useState<number | null>(null);
  const [debouncedSearchQuery] = useDebounce(search, 500);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const [vendors, setVendors] = useState<VendorData[]>([]);

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleOpenModal = (vendor: VendorData | null = null) => {
    setEditingVendor(vendor);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingVendor(null);
  };

  const handleSaveVendor = (vendorToSave: VendorData) => {
    const exists = vendors.some((v) => v.id === vendorToSave.id);
    if (exists) {
      handleUpdateVendorItem(vendorToSave);
      // showAlert("Vendor updated successfully!", "success");
    } else {
      handleCreateVendorItem(vendorToSave);
      // showAlert("Vendor added successfully!", "success");
    }
  };

  const handleDeleteVendor = (id: number) => {
    setVendorIdToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (vendorIdToDelete !== null) {

      apiDelete(`${API.DELETE_VENDOR_ITEM_API}/${vendorIdToDelete}`)
        .then((res) => {
          if (res?.status?.code === 1000) {
            fetchVendorItems();
          } else {
            showAlert(
              res?.status?.message || "Failed to delete vendor item.",
              "error"
            );
          }
        })
        .catch(() => {
          showAlert(
            "Error occurred while deleting vendor item. Please try again later.",
            "error"
          );
        });
      setDeleteModalOpen(false);
      setVendorIdToDelete(null);
    }
  };

  const handleCreateVendorItem = (vendorData: VendorData) => {
     const payload = {
    ...vendorData,
    branchId, 
  };
    apiPost(`${API.CREATE_VENDOR_ITEM_API}`, payload)
      .then((res) => {
        if (res?.status?.code === 1000) {
          handleCloseModal();
          fetchVendorItems();
        } else {
          showAlert(
            res?.status?.message || "Failed to create vendor item.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while creating vendor item. Please try again later.",
          "error"
        );
      });
  };

  const handleUpdateVendorItem = (vendorData: VendorData) => {
    const params = new URLSearchParams();
    params.append("vendor_id", vendorData.id.toString());

    const { id, ...updatedData } = vendorData;
    const vendor_id = id;

    apiPut(`${API.UPDATE_VENDOR_ITEM_API}/${vendor_id}`, updatedData)
      .then((res) => {
        if (res?.status?.code === 1000) {
          handleCloseModal();
          fetchVendorItems();
        } else {
          showAlert(
            res?.status?.message || "Failed to update vendor item.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while updating vendor item. Please try again later.",
          "error"
        );
      });
  };

  const fetchVendorItems = () => {
    if (branchId === null) return;

    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    params.append("search", debouncedSearchQuery);
    params.append("limit", "10");

    apiGet(`${API.GET_VENDOR_ITEMS_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data.vendors)) {
          setVendors(res.data.vendors);
        } else if (res?.status?.code === 4002) {
          setVendors([]);
          return;
        } else {
          setVendors([]);
          showAlert(
            res?.status?.message || "Failed to fetch vendor items.",
            "error"
          );
        }
      })
      .catch(() => {
        setVendors([]);
        showAlert(
          "Error occurred while fetching vendor items. Please try again later.",
          "error"
        );
      });
  };

  const filteredVendors = vendors.filter((vendor) =>
    Object.values(vendor).some((value) =>
      String(value).toLowerCase().includes(search.toLowerCase())
    )
  );

  useEffect(() => {
    fetchVendorItems();
  }, [branchId, debouncedSearchQuery]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="proman-card">
        <CardContent className="proman-card-content">
          <Box>
            <Typography variant="h6" className="proman-title">
              Vendor Management - Items
            </Typography>

            <Box className="proman-header">
              <TextField
                placeholder="Search"
                size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-bar-proman"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <img
                        src={searchGif}
                        alt="search"
                        className="search-icon-proman"
                      />
                    </InputAdornment>
                  ),
                  endAdornment: search && (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setSearch("")} size="small">
                        <CloseIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Box>

          <Box className="proman-table-container">
            <Table className="proman-table" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Vendor Name</TableCell>
                  <TableCell>Contact Person</TableCell>
                  <TableCell>Contact Info</TableCell>
                  <TableCell>Mail ID</TableCell>
                  <TableCell>Supplied Items</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredVendors.map((vendor, index) => (
                  <TableRow key={vendor.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{vendor.vendorName}</TableCell>
                    <TableCell>{vendor.contactPerson}</TableCell>
                    <TableCell>{vendor.contactInfo}</TableCell>
                    <TableCell>
                      <Link
                        href={`mailto:${vendor.mailId}`}
                        underline="hover"
                        className="proman-email"
                      >
                        {vendor.mailId}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {vendor.suppliedItems.map((item, i) => (
                        <Typography key={i} variant="body2">
                          {`${i + 1}. ${item}`}
                        </Typography>
                      ))}
                    </TableCell>
                    <TableCell>
                      <Switch checked={vendor.status} disabled />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteVendor(vendor.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleOpenModal(vendor)}
                      >
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>

          <Box className="proman-footer">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              className="add-btn-proman"
              onClick={() => handleOpenModal(null)}
            >
              Add
            </Button>
          </Box>
        </CardContent>
      </Card>
      <AddVendorModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveVendor}
        vendorToEdit={editingVendor}
      />
      <DeleteConfirmationModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
      />
    </>
  );
};

export default PromotionalManagement;
