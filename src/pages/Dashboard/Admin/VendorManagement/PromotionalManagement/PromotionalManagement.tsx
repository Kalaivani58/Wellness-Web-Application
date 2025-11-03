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
import {
  Edit,
  Delete,
  Call as CallIcon,
  Visibility as VisibilityIcon,
} from "@mui/icons-material";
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

const mockGymImages = [
  "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=870&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=869&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=870&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=775&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517836357463-d2Sdfeac3438?q=80&w=870&auto=format&fit=crop",
];

interface VendorData {
  id: number;
  vendorName: string;
  contactPerson: string;
  contactInfo: string;
  mailId: string;
  suppliedItems: string[];
  status: boolean;
  address: string;
  vendorSource: string;
  latestPriceUpdate: string;
  image: string;
}

const initialVendorState: Omit<VendorData, "id"> = {
  vendorName: "",
  contactPerson: "",
  contactInfo: "",
  mailId: "",
  suppliedItems: [], // This is the key change for the default
  status: true,
  address: "",
  vendorSource: "",
  latestPriceUpdate: "",
  image: "",
};

interface PromotionalManagementProps {
  branchId: number | null;
}

const AddVendorModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (vendor: VendorData) => void;
  vendorToEdit: VendorData | null;
  onOpenProducts: () => void;
  onOpenVerification: () => void;
}> = ({
  open,
  onClose,
  onSave,
  vendorToEdit,
  onOpenProducts,
  onOpenVerification,
}) => {
  const [formData, setFormData] = useState<Omit<VendorData, "id"> | VendorData>(
    initialVendorState
  );
  const [suppliedItemsText, setSuppliedItemsText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (vendorToEdit) {
      setFormData(vendorToEdit);
      // Ensure suppliedItems is an array before joining
      setSuppliedItemsText((vendorToEdit.suppliedItems || []).join(", "));
      setImagePreview(vendorToEdit.image || null);
    } else {
      setFormData(initialVendorState);
      setSuppliedItemsText("");
      setImagePreview(null);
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
        <Box className="modal-container">
          <Card className="modal-card">
            <Box className="modal-header">
              <Typography variant="h6" className="modal-title">
                {isEditMode ? "Edit Vendor" : "Add Vendor"}
              </Typography>
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
            <CardContent className="modal-card-content">
              <Card className="inner-card">
                <CardContent className="inner-card-content">
                  <Box className="vendor-table-card">
                    <Table className="vendor-modal-table">
                      <TableHead>
                        <TableRow className="vendor-table-header">
                          <TableCell>Vendor Name</TableCell>
                          <TableCell>Contact Person</TableCell>
                          <TableCell>Contact Info</TableCell>
                          <TableCell>Mail ID</TableCell>
                          <TableCell>Address</TableCell>
                          <TableCell>Product</TableCell>
                          <TableCell>Verification</TableCell>
                          <TableCell>Vendor Source</TableCell>
                          <TableCell>Latest Price Update</TableCell>
                          <TableCell>
                            Supplied Items (comma-separated)
                          </TableCell>
                          <TableCell>Image</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow className="vendor-table-body">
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
                              className="contact-info-field"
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
                              sx={{ minWidth: "250px" }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="address"
                              value={formData.address}
                              onChange={handleChange}
                              sx={{ minWidth: "250px" }}
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outlined"
                              startIcon={<AddIcon />}
                              onClick={onOpenProducts}
                              sx={{ textTransform: "none" }}
                            >
                              Add
                            </Button>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outlined"
                              startIcon={<AddIcon />}
                              onClick={onOpenVerification}
                              sx={{ textTransform: "none" }}
                            >
                              Add
                            </Button>
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="vendorSource"
                              value={formData.vendorSource}
                              onChange={handleChange}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="latestPriceUpdate"
                              value={formData.latestPriceUpdate}
                              onChange={handleChange}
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
                            {imagePreview && (
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="modal-image-preview"
                              />
                            )}
                            <Button
                              variant="outlined"
                              component="label"
                              size="small"
                              sx={{ textTransform: "none" }}
                            >
                              {imagePreview ? "Change Image" : "Upload Image"}
                              <input
                                type="file"
                                hidden
                                accept="image/*"
                                onChange={(e) => {
                                  if (
                                    e.target.files &&
                                    e.target.files[0]
                                  ) {
                                    const file = e.target.files[0];
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      const resultUrl =
                                        reader.result as string;
                                      setImagePreview(resultUrl);
                                      setFormData((prev) => ({
                                        ...prev,
                                        image: resultUrl,
                                      }));
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </Button>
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
                <Box className="modal-footer-pro">
                  <Button
                    variant="outlined"
                    onClick={onClose}
                    className="cancel-btn"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    endIcon={<CheckCircleIcon />}
                    className="save-btn"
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
      <Box className="modal-container-del-pro">
        <Card className="modal-card-del-pro">
          <Box className="modal-header-del-pro">
            <Typography variant="h6" className="modal-title-del-pro">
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
          <Box className="modal-footer-del-pro">
            <Button variant="outlined" onClick={onClose} className="cancel-btn">
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              className="save-btn"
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

const VerificationModal: React.FC<{
  open: boolean;
  onClose: () => void;
  isEditMode: boolean;
}> = ({ open, onClose, isEditMode }) => {
  const [verifications, setVerifications] = useState({
    email: false,
    website: true,
    call: true,
    physical: true,
  });

  const handleToggle = (type: keyof typeof verifications) => {
    setVerifications((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const enabledCount = Object.values(verifications).filter(Boolean).length;
  const isSaveDisabled = enabledCount < 2;

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      slots={{ backdrop: Backdrop }}
      slotProps={{ backdrop: { timeout: 500 } }}
    >
      <Fade in={open}>
        <Box className="verification-modal-container">
          <Card className="verification-modal-card">
            <Box className="verification-modal-header">
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
            <CardContent>
              <Card className="inner-verification-card">
                <Table>
                  <TableHead>
                    <TableRow className="verification-table-header">
                      <TableCell>Verification Types</TableCell>
                      <TableCell>Toggle</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Email Verification
                      </TableCell>
                      <TableCell>
                        <Switch
                          sx={{ marginLeft: "2.5rem" }}
                          checked={verifications.email}
                          onChange={() => handleToggle("email")}
                          disabled={!isEditMode}
                          classes={{
                            root: "custom-switch-root",
                            switchBase: "custom-switch-base",
                            thumb: "custom-switch-thumb",
                            track: "custom-switch-track",
                            checked: "Mui-checked",
                          }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Website Check
                      </TableCell>
                      <TableCell>
                        <Switch
                          sx={{ marginLeft: "2.5rem" }}
                          checked={verifications.website}
                          onChange={() => handleToggle("website")}
                          disabled={!isEditMode}
                          classes={{
                            root: "custom-switch-root",
                            switchBase: "custom-switch-base",
                            thumb: "custom-switch-thumb",
                            track: "custom-switch-track",
                            checked: "Mui-checked",
                          }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Call Verification
                      </TableCell>
                      <TableCell>
                        <Switch
                          sx={{ marginLeft: "2.5rem" }}
                          checked={verifications.call}
                          onChange={() => handleToggle("call")}
                          disabled={!isEditMode}
                          classes={{
                            root: "custom-switch-root",
                            switchBase: "custom-switch-base",
                            thumb: "custom-switch-thumb",
                            track: "custom-switch-track",
                            checked: "Mui-checked",
                          }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Physical Visit
                      </TableCell>
                      <TableCell>
                        <Switch
                          sx={{ marginLeft: "2.5rem" }}
                          checked={verifications.physical}
                          onChange={() => handleToggle("physical")}
                          disabled={!isEditMode}
                          classes={{
                            root: "custom-switch-root",
                            switchBase: "custom-switch-base",
                            thumb: "custom-switch-thumb",
                            track: "custom-switch-track",
                            checked: "Mui-checked",
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Card>
              {isEditMode && (
                <Typography
                  className="verification-error-text"
                  variant="caption"
                >
                  *Atleast two verification should be done
                </Typography>
              )}
            </CardContent>
            {isEditMode && (
              <Box className="verification-modal-footer">
                <Button
                  variant="contained"
                  onClick={onClose}
                  className="save-btn"
                  disabled={isSaveDisabled}
                  endIcon={<CheckCircleIcon />}
                >
                  Save
                </Button>
              </Box>
            )}
          </Card>
        </Box>
      </Fade>
    </Modal>
  );
};

const ViewProductsModal: React.FC<{
  open: boolean;
  onClose: () => void;
  isEditMode: boolean;
}> = ({ open, onClose, isEditMode }) => {
  interface ProductData {
    sNo: number;
    item: string;
    basePrice: string;
    finalPrice: string;
  }

  const initialData: ProductData[] = [
    { sNo: 1, item: "Shaker Bottle", basePrice: "110", finalPrice: "100" },
    { sNo: 2, item: "Gym T-Shirt", basePrice: "1100", finalPrice: "1000" },
  ];

  const [products, setProducts] = useState<ProductData[]>(initialData);

  useEffect(() => {
    if (open) {
      setProducts(initialData);
    }
  }, [open]);

  const handleProductChange = (
    index: number,
    field: keyof Omit<ProductData, "sNo">,
    value: string
  ) => {
    const updatedProducts = [...products];
    updatedProducts[index] = { ...updatedProducts[index], [field]: value };
    setProducts(updatedProducts);
  };

  const handleAddRow = () => {
    setProducts([
      ...products,
      {
        sNo: products.reduce((max, p) => (p.sNo > max ? p.sNo : max), 0) + 1,
        item: "",
        basePrice: "",
        finalPrice: "",
      },
    ]);
  };

  const handleSave = () => {
    console.log("Saving products:", products);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      slots={{ backdrop: Backdrop }}
      slotProps={{ backdrop: { timeout: 500 } }}
    >
      <Fade in={open}>
        <Box className="product-modal-container">
          <Card className="product-modal-card">
            <Box className="product-modal-header-container">
              <Typography variant="h6">
                {isEditMode ? "Manage Products" : "View Products"}
              </Typography>
              <IconButton
                onClick={onClose}
                size="small"
                className="product-modal-close-btn"
              >
                <CloseIcon />
              </IconButton>
            </Box>
            <CardContent>
              <Card className="inner-products-card">
                <Table>
                  <TableHead>
                    <TableRow className="product-modal-header">
                      <TableCell>S.No</TableCell>
                      <TableCell>Supplied Item</TableCell>
                      <TableCell>Base Price</TableCell>
                      <TableCell>Final Price</TableCell>
                      <TableCell>Image</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((product, index) => (
                      <TableRow key={index}>
                        <TableCell>{product.sNo}</TableCell>
                        <TableCell>
                          <TextField
                            value={product.item}
                            onChange={(e) =>
                              handleProductChange(index, "item", e.target.value)
                            }
                            size="small"
                            InputProps={{
                              readOnly: !isEditMode,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            value={product.basePrice}
                            onChange={(e) =>
                              handleProductChange(
                                index,
                                "basePrice",
                                e.target.value
                              )
                            }
                            size="small"
                            type="number"
                            InputProps={{
                              readOnly: !isEditMode,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            value={product.finalPrice}
                            onChange={(e) =>
                              handleProductChange(
                                index,
                                "finalPrice",
                                e.target.value
                              )
                            }
                            size="small"
                            type="number"
                            InputProps={{
                              readOnly: !isEditMode,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outlined"
                            component="label"
                            size="small"
                            className="product-modal-upload-btn"
                            disabled={!isEditMode}
                          >
                            Upload
                            <input type="file" hidden />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </CardContent>
            {isEditMode && (
              <Box className="product-modal-footer">
                <Button
                  variant="contained"
                  onClick={handleAddRow}
                  startIcon={<AddIcon />}
                  className="product-add-btn"
                >
                  Add
                </Button>
                <Button
                  variant="contained"
                  onClick={handleSave}
                  className="product-save-btn"
                >
                  Save
                </Button>
              </Box>
            )}
          </Card>
        </Box>
      </Fade>
    </Modal>
  );
};

const PromotionalManagement: React.FC<PromotionalManagementProps> = ({
  branchId,
}) => {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorData | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [vendorIdToDelete, setVendorIdToDelete] = useState<number | null>(null);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [isVerificationEditable, setIsVerificationEditable] = useState(false);

  const [isViewProductsModalOpen, setIsViewProductsModalOpen] = useState(false);
  const [isProductModalInEditMode, setIsProductModalInEditMode] =
    useState(false);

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

  const handleOpenProductsModal = (isEditable: boolean) => {
    setIsProductModalInEditMode(isEditable);
    setIsViewProductsModalOpen(true);
  };

  const handleOpenVerificationModal = (isEditable: boolean) => {
    setIsVerificationEditable(isEditable);
    setIsVerificationModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingVendor(null);
  };

  const handleSaveVendor = (vendorToSave: VendorData) => {
    const exists = vendors.some((v) => v.id === vendorToSave.id);
    if (exists) {
      setVendors(
        vendors.map((v) => (v.id === vendorToSave.id ? vendorToSave : v))
      );
      handleUpdateVendorItem(vendorToSave);
    } else {
      handleCreateVendorItem(vendorToSave);
    }
    handleCloseModal();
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
    const { id, ...updatedData } = vendorData;
    const vendor_id = id;

    apiPut(`${API.UPDATE_VENDOR_ITEM_API}/${vendor_id}`, updatedData)
      .then((res) => {
        if (res?.status?.code === 1000) {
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
          
          // =================== FIX APPLIED HERE ===================
          const augmentedVendors = res.data.vendors.map(
            (vendor: any, index: number) => ({
              ...initialVendorState, // 1. Apply all defaults (like suppliedItems: [])
              ...vendor,             // 2. Override defaults with API data
              // 3. Add/override with your mock data
              address:
                "No. 46 MG Road, Indronagar, Bengaluru - 560038, Karnataka",
              vendorSource: index % 2 === 0 ? "Google" : "Other",
              latestPriceUpdate: "15/09/2025",
              image: mockGymImages[index % mockGymImages.length],
            })
          );
          // ========================================================

          setVendors(augmentedVendors);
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
      <Card className="promo-card">
        <CardContent className="promo-card-content">
          <Box>
            <Typography variant="h6" className="promo-title">
              Vendor Management - Items
            </Typography>

            <Box className="promo-header">
              <TextField
                placeholder="Search"
                size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-bar"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <img
                        src={searchGif}
                        alt="search"
                        className="search-icon"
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

          <Box className="promo-table-container">
            <Table className="promo-table" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Vendor Name</TableCell>
                  <TableCell>Contact Person</TableCell>
                  <TableCell>Contact Info</TableCell>
                  <TableCell>Mail ID</TableCell>
                  <TableCell>Address</TableCell>
                  <TableCell>View Products</TableCell>
                  <TableCell>Vendor Source</TableCell>
                  <TableCell>Verification</TableCell>
                  <TableCell>Supplied Items</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Latest Price Update</TableCell>
                  <TableCell>Image</TableCell>
                  <TableCell>Call</TableCell>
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
                        className="promo-email"
                      >
                        {vendor.mailId}
                      </Link>
                    </TableCell>
                    <TableCell>{vendor.address}</TableCell>
                    <TableCell>
                      <Link
                        href="#"
                        underline="hover"
                        onClick={(e) => {
                          e.preventDefault();
                          handleOpenProductsModal(false); // Not editable
                        }}
                        className="view-link"
                      >
                        <VisibilityIcon fontSize="small" /> View
                      </Link>
                    </TableCell>
                    <TableCell>{vendor.vendorSource}</TableCell>
                    <TableCell>
                      <Link
                        href="#"
                        underline="hover"
                        onClick={(e) => {
                          e.preventDefault();
                          handleOpenVerificationModal(false);
                        }}
                        className="view-link"
                      >
                        <VisibilityIcon fontSize="small" /> View
                      </Link>
                    </TableCell>
                    <TableCell>
                      {/* This map is now safe because suppliedItems is guaranteed 
                        to be an array (at least []) from the fetch function.
                      */}
                      {(vendor.suppliedItems || []).map((item, i) => (
                        <Typography key={i} variant="body2">
                          {`${i + 1}. ${item}`}
                        </Typography>
                      ))}
                    </TableCell>
                    <TableCell>
                      <Switch checked={vendor.status} disabled />
                    </TableCell>
                    <TableCell>{vendor.latestPriceUpdate}</TableCell>
                    <TableCell>
                      <img
                        src={vendor.image}
                        alt={vendor.vendorName}
                        className="vendor-image"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" className="call-button">
                        <CallIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteVendor(vendor.id)}
                      >
                        <Delete />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenModal(vendor)}
                      >
                        <Edit />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>

          <Box className="promo-footer">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              className="add-btn"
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
        onOpenProducts={() => handleOpenProductsModal(true)}
        onOpenVerification={() => handleOpenVerificationModal(true)}
      />
      <DeleteConfirmationModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
      />
      <VerificationModal
        open={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        isEditMode={isVerificationEditable}
      />
      <ViewProductsModal
        open={isViewProductsModalOpen}
        onClose={() => setIsViewProductsModalOpen(false)}
        isEditMode={isProductModalInEditMode}
      />
    </>
  );
};

export default PromotionalManagement;