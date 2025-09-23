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
  Select,
  MenuItem,
  FormControl,
  FormHelperText,
  SelectChangeEvent,
} from "@mui/material";
import searchGif from "../../../../../assets/media/gif/search.gif";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./OperationalManagement.scss";
import { useDebounce } from "use-debounce";
import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
} from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";

interface EquipmentVendor {
  id: number;
  vendorName: string;
  contactPerson: string;
  contactInfo: string;
  mailId: string;
  category: string;
  suppliedEquipment: string[];
  warrantySupport: boolean;
  status: boolean;
}

interface OperationalManagementProps {
  branchId: number | null;
}

const initialVendorState: Omit<EquipmentVendor, "id"> = {
  vendorName: "",
  contactPerson: "",
  contactInfo: "",
  mailId: "",
  category: "",
  suppliedEquipment: [],
  warrantySupport: true,
  status: true,
};

const AddEquipmentVendorModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (vendor: EquipmentVendor) => void;
  vendorToEdit: EquipmentVendor | null;
}> = ({ open, onClose, onSave, vendorToEdit }) => {
  const [formData, setFormData] = useState<
    Omit<EquipmentVendor, "id"> | EquipmentVendor
  >(initialVendorState);
  const [suppliedEquipmentText, setSuppliedEquipmentText] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (vendorToEdit) {
      setFormData(vendorToEdit);
      setSuppliedEquipmentText(vendorToEdit.suppliedEquipment.join(", "));
    } else {
      setFormData(initialVendorState);
      setSuppliedEquipmentText("");
    }
    setErrors({});
  }, [vendorToEdit, open]);

  const validate = (): boolean => {
    let tempErrors: { [key: string]: string } = {};
    if (!formData.vendorName.trim())
      tempErrors.vendorName = "Vendor name is required.";
    if (!formData.contactPerson.trim())
      tempErrors.contactPerson = "Contact person is required.";
    if (!/^\d{10}$/.test(formData.contactInfo)) {
      tempErrors.contactInfo = "Contact number must be 10 digits.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.mailId)) {
      tempErrors.mailId = "Email format required.";
    }
    if (!formData.category) {
      tempErrors.category = "Category is required.";
    }
    if (!suppliedEquipmentText.trim()) {
      tempErrors.suppliedEquipment = "Supplied equipment is required.";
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
          contactInfo: "Contact number must be 10 digits.",
        }));
      } else {
        setErrors((prev) => {
          const newErrors = { ...prev };
          if (newErrors.contactInfo === "Contact number must be 10 digits.") {
            delete newErrors.contactInfo;
          }
          return newErrors;
        });
      }
    }
  };

  const handleSelectChange = (e: SelectChangeEvent<string>) => {
    const value = e.target.value as string;
    setFormData((prev) => ({ ...prev, category: value }));
    if (value) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.category;
        return newErrors;
      });
    }
  };

  const handleEquipmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSuppliedEquipmentText(value);
    const items = value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item);
    setFormData((prev) => ({ ...prev, suppliedEquipment: items }));

    if (value.trim() && errors.suppliedEquipment) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.suppliedEquipment;
        return newErrors;
      });
    }
  };

  const handleWarrantyChange = (e: SelectChangeEvent<string>) => {
    setFormData((prev) => ({
      ...prev,
      warrantySupport: e.target.value === "Yes",
    }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, status: e.target.checked }));
  };

  const handleSave = () => {
    if (validate()) {
      const finalVendor: EquipmentVendor = {
        ...initialVendorState,
        ...formData,
        id: (formData as EquipmentVendor).id || Date.now(),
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
      slotProps={{ backdrop: { timeout: 500 } }}
    >
      <Fade in={open}>
        <Box className="modal-container-opr">
          <Card className="modal-card-opr">
            <Box className="modal-header-opr">
              <Typography variant="h6" className="modal-title-opr">
                {isEditMode ? "Edit Equipment Vendor" : "Add Equipment Vendor"}
              </Typography>
              <IconButton onClick={onClose} size="small" className="close-btn-opr">
                <CloseIcon />
              </IconButton>
            </Box>
            <CardContent>
              <Card className="inner-card-opr">
                <CardContent>
                  <Box className="vendor-table-card-opr">
                    <Table className="vendor-modal-table-opr">
                      <TableHead>
                        <TableRow className="vendor-table-header-opr">
                          <TableCell>Vendor Name</TableCell>
                          <TableCell>Contact Person</TableCell>
                          <TableCell>Contact Info</TableCell>
                          <TableCell>Mail ID</TableCell>
                          <TableCell>Category</TableCell>
                          <TableCell>Supplied Equipment</TableCell>
                          <TableCell>Warranty Support</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow className="vendor-table-body-opr">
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
                              size="small"
                              name="contactInfo"
                              className="contact-info-field-opr "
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
                            <FormControl
                              fullWidth
                              size="small"
                              error={!!errors.category}
                            >
                              <Select
                                value={formData.category}
                                onChange={handleSelectChange}
                                displayEmpty
                              >
                                <MenuItem value="" disabled>
                                  Select Category
                                </MenuItem>
                                <MenuItem value="Cardio">Cardio</MenuItem>
                                <MenuItem value="Weights">Weights</MenuItem>
                                <MenuItem value="Accessories">
                                  Accessories
                                </MenuItem>
                              </Select>
                              {errors.category && (
                                <FormHelperText>
                                  {errors.category}
                                </FormHelperText>
                              )}
                            </FormControl>
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="suppliedEquipment"
                              value={suppliedEquipmentText}
                              onChange={handleEquipmentChange}
                              error={!!errors.suppliedEquipment}
                              helperText={errors.suppliedEquipment}
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              size="small"
                              value={formData.warrantySupport ? "Yes" : "No"}
                              onChange={handleWarrantyChange}
                              fullWidth
                            >
                              <MenuItem value="Yes">Yes</MenuItem>
                              <MenuItem value="No">No</MenuItem>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={formData.status}
                              onChange={handleStatusChange}
                            />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </Box>
                </CardContent>
                <Box className="modal-footer-opr">
                  <Button
                    variant="outlined"
                    onClick={onClose}
                    className="cancel-btn-opr"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    endIcon={<CheckCircleIcon />}
                    className="save-btn-opr"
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
      <Box className="modal-container-del-opr">
        <Card className="modal-card-del-opr">
          <Box className="modal-header-del-opr">
            <Typography variant="h6" className="modal-title-del-opr">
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
          <Box className="modal-footer-del-opr">
            <Button variant="outlined" onClick={onClose} className="cancel-btn-opr">
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              className="save-btn-opr"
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

const OperationalManagement: React.FC<OperationalManagementProps> = ({
  branchId,
}) => {
  const [search, setSearch] = useState("");
  const [debouncedSearchQuery] = useDebounce(search, 500);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<EquipmentVendor | null>(
    null
  );
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [vendorIdToDelete, setVendorIdToDelete] = useState<number | null>(null);

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const [vendors, setVendors] = useState<EquipmentVendor[]>([]);

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleOpenModal = (vendor: EquipmentVendor | null = null) => {
    setEditingVendor(vendor);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingVendor(null);
  };

  const handleSaveVendor = (vendorToSave: EquipmentVendor) => {
    const exists = vendors.some((v) => v.id === vendorToSave.id);
    if (exists) {
      handleUpdateVendorEquipment(vendorToSave);
      // showAlert("Vendor updated successfully!", "success");
    } else {
      handleCreateVendorEquipment(vendorToSave);
      // showAlert("Vendor added successfully!", "success");
    }
    handleCloseModal();
  };

  const handleDeleteVendor = (id: number) => {
    setVendorIdToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (vendorIdToDelete !== null) {
      apiDelete(`${API.DELETE_VENDOR_EQUIPMENT_API}/${vendorIdToDelete}`)
        .then((res) => {
          if (res?.status?.code === 1000) {
            fetchVendorEquipments();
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

  const handleCreateVendorEquipment = (vendorData: EquipmentVendor) => {
    const payload = {
      ...vendorData,
      branchId,
    };
    apiPost(`${API.CREATE_VENDOR_EQUIPMENT_API}`, payload)
      .then((res) => {
        if (res?.status?.code === 1000) {
          handleCloseModal();
          fetchVendorEquipments();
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

  const handleUpdateVendorEquipment = (vendorData: EquipmentVendor) => {
    const params = new URLSearchParams();
    params.append("vendor_id", vendorData.id.toString());

    const { id, ...updatedData } = vendorData;
    const vendor_id = id;

    apiPut(`${API.UPDATE_VENDOR_EQUIPMENT_API}/${vendor_id}`, updatedData)
      .then((res) => {
        if (res?.status?.code === 1000) {
          handleCloseModal();
          fetchVendorEquipments();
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

  const fetchVendorEquipments = () => {
    if (branchId === null) return;

    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    params.append("search", debouncedSearchQuery);
    params.append("limit", "10");

    apiGet(`${API.GET_VENDOR_EQUIPMENTS_API}?${params.toString()}`)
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
    fetchVendorEquipments();
  }, [branchId, debouncedSearchQuery]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="operational-card">
        <CardContent>
          <Box className="operational-header">
            <Typography variant="h6" className="operational-title">
              Vendor Management - Equipment
            </Typography>

            <TextField
              placeholder="Search"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="operational-search-bar"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchGif} alt="search" className="search-icon-opr" />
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

          <Box className="operational-table-container">
            <Table className="operational-table" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Vendor Name</TableCell>
                  <TableCell>Contact Person</TableCell>
                  <TableCell>Contact Info</TableCell>
                  <TableCell>Mail ID</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Supplied Equipment</TableCell>
                  <TableCell>Warranty Support</TableCell>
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
                        className="promo-email-opr"
                      >
                        {vendor.mailId}
                      </Link>
                    </TableCell>
                    <TableCell>{vendor.category}</TableCell>
                    <TableCell>
                      {vendor.suppliedEquipment.map((item, i) => (
                        <Typography key={i} variant="body2">
                          {`${i + 1}. ${item}`}
                        </Typography>
                      ))}
                    </TableCell>
                    <TableCell>
                      {vendor.warrantySupport ? "Yes" : "No"}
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

          <Box className="operational-footer">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              className="add-btn-opr"
              onClick={() => handleOpenModal(null)}
            >
              Add
            </Button>
          </Box>
        </CardContent>
      </Card>

      <AddEquipmentVendorModal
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

export default OperationalManagement;
