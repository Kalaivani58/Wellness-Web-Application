import React, { useState, useEffect } from "react";
import {
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  Box,
  Modal,
  Fade,
  Backdrop,
  CardContent,
  Switch,
  Select,
  MenuItem,
  TextField,
  FormControl,
  FormHelperText,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./PromotionalInventoryCard.scss";

interface InventoryItem {
  itemName: string;
  sku: string;
  offerType: "Goodie" | "Voucher" | "Coupon" | "";
  image: string | File;
  description: string;
  vendor: string;
  contactInfo: string;
  mailId: string;
  stock: number;
  threshold: number;
  status: "Active" | "Inactive";
}

const mockVendorData = [
  {
    vendorName: "FitBrand",
    contactInfo: "9876543210",
    mailId: "fitbrand@xyz.com",
  },
  {
    vendorName: "VouchSafe",
    contactInfo: "9876543211",
    mailId: "ananya@vouchsafe.com",
  },
  {
    vendorName: "GymPromoWorks",
    contactInfo: "9876543212",
    mailId: "promos@gpw.com",
  },
];

const initialInventoryData: InventoryItem[] = [
  {
    itemName: "Gym Shaker Bottle",
    sku: "SKU-GYM-SH01",
    offerType: "Goodie",
    image: "../../../../../../../src/assets/media/images/shaker.png",
    description: "Branded Bottle",
    vendor: "FitBrand",
    contactInfo: "9876543210",
    mailId: "fitbrand@xyz.com",
    stock: 120,
    threshold: 20,
    status: "Active",
  },
  {
    itemName: "₹200 Voucher",
    sku: "SKU-PRT-P02",
    offerType: "Voucher",
    image: "../../../../../../../src/assets/media/images/voucher.jpeg",
    description: "Redeem on class",
    vendor: "VouchSafe",
    contactInfo: "9876543211",
    mailId: "ananya@vouchsafe.com",
    stock: 80,
    threshold: 10,
    status: "Inactive",
  },
  {
    itemName: "Gym T-Shirt",
    sku: "SKU-TSH-L-01",
    offerType: "Goodie",
    image: "../../../../../../../src/assets/media/images/goodies.png",
    description: "XL Dry Fit",
    vendor: "FitBrand",
    contactInfo: "9876543210",
    mailId: "fitbrand@xyz.com",
    stock: 60,
    threshold: 15,
    status: "Active",
  },
];

const StatusIndicator = ({ status }: { status: string }) => {
  const statusClass = status.toLowerCase();
  return (
    <Box className={`promo-status-indicator ${statusClass}`}>
      <span className="promo-status-dot" />
      {status}
    </Box>
  );
};

const AddInventoryItemModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (item: InventoryItem) => void;
  itemToEdit: InventoryItem | null;
}> = ({ open, onClose, onSave, itemToEdit }) => {
  const initialFormState: InventoryItem = {
    itemName: "",
    sku: "",
    offerType: "",
    image: "",
    description: "",
    vendor: "",
    contactInfo: "",
    mailId: "",
    stock: 0,
    threshold: 0,
    status: "Active",
  };

  const [formData, setFormData] = useState<InventoryItem>(initialFormState);
  const [fileName, setFileName] = useState<string>("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    const vendorDetails = mockVendorData.find(
      (v) => v.vendorName.toLowerCase() === formData.vendor.toLowerCase()
    );
    if (vendorDetails) {
      setFormData((prev) => ({
        ...prev,
        contactInfo: vendorDetails.contactInfo,
        mailId: vendorDetails.mailId,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        contactInfo: "",
        mailId: "",
      }));
    }
  }, [formData.vendor]);

  useEffect(() => {
    if (itemToEdit) {
      setFormData(itemToEdit);
      if (itemToEdit.image && typeof itemToEdit.image === "string") {
        const imageName = itemToEdit.image.split("/").pop() || "image";
        setFileName(imageName);
      }
    } else {
      setFormData(initialFormState);
      setFileName("");
    }
    setErrors({});
  }, [itemToEdit, open]);

  const validate = (): boolean => {
    const tempErrors: { [key: string]: string } = {};
    if (!formData.itemName.trim())
      tempErrors.itemName = "Item name is required.";
    if (!formData.sku.trim()) tempErrors.sku = "SKU is required.";
    if (!formData.image) tempErrors.image = "Image/Video is required.";
    if (!formData.offerType) tempErrors.offerType = "Offer type is required.";
    if (!formData.description.trim())
      tempErrors.description = "Description is required.";
    if (!formData.vendor) tempErrors.vendor = "Vendor is required.";
    if (formData.stock <= 0) tempErrors.stock = "Stock must be positive.";
    if (formData.threshold <= 0)
      tempErrors.threshold = "Threshold must be positive.";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>
  ) => {
    const { name, value } = e.target;
    const fieldName = name as keyof InventoryItem;

    setFormData((prev) => ({ ...prev, [fieldName]: value as any }));

    if ((value as string).trim() !== "" && errors[fieldName]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  const handleSelectChange = (
    e: React.ChangeEvent<{ name?: string; value: unknown }>
  ) => {
    const { name, value } = e.target;
    const fieldName = name as keyof InventoryItem;

    setFormData((prev) => ({ ...prev, [fieldName]: value as any }));

    if (value && errors[fieldName]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");
      if (isImage || isVideo) {
        setFileName(file.name);
        setFormData((prev) => ({ ...prev, image: file }));
        if (errors.image) {
          setErrors((prev) => ({ ...prev, image: "" }));
        }
      } else {
        setErrors((prev) => ({
          ...prev,
          image: "Only image and video files are supported.",
        }));
      }
    }
  };

  const handleSave = () => {
    if (validate()) {
      onSave(formData);
    }
  };

  const isEditMode = itemToEdit !== null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      slots={{ backdrop: Backdrop }}
      slotProps={{ backdrop: { timeout: 500 } }}
    >
      <Fade in={open}>
        <Box className="pro-modal-container">
          <Card className="pro-modal-card">
            <Box className="pro-modal-header">
              <Typography variant="h6" className="pro-modal-title">
                {isEditMode ? "Edit Promotional Item" : "Add Promotional Item"}
              </Typography>
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
            <CardContent>
              <Card className="pro-inner-card">
                <CardContent>
                  <Box className="pro-vendor-table-card">
                    <Table className="pro-vendor-modal-table">
                      <TableHead>
                        <TableRow>
                          <TableCell>Item Name</TableCell>
                          <TableCell>SKU</TableCell>
                          <TableCell>Image/Video</TableCell>
                          <TableCell>Offer Type</TableCell>
                          <TableCell>Description</TableCell>
                          <TableCell>Vendor</TableCell>
                          <TableCell>Contact Info</TableCell>
                          <TableCell>Mail ID</TableCell>
                          <TableCell>Stock</TableCell>
                          <TableCell>Threshold</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>
                            <TextField
                              size="small"
                              name="itemName"
                              value={formData.itemName}
                              onChange={handleChange}
                              error={!!errors.itemName}
                              helperText={errors.itemName}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="sku"
                              value={formData.sku}
                              onChange={handleChange}
                              error={!!errors.sku}
                              helperText={errors.sku}
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              className="image-upload-cell-pro-inv"
                              variant="outlined"
                              component="label"
                              size="small"
                            >
                              Choose
                              <input
                                type="file"
                                hidden
                                onChange={handleFileChange}
                                accept="image/*,video/*"
                              />
                            </Button>
                            {fileName && (
                              <Typography variant="body2">{fileName}</Typography>
                            )}
                            {errors.image && (
                              <Typography
                                color="error"
                                variant="caption"
                                display="block"
                              >
                                {errors.image}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <FormControl
                              fullWidth
                              size="small"
                              error={!!errors.offerType}
                            >
                              <Select
                                name="offerType"
                                value={formData.offerType}
                                onChange={handleSelectChange}
                                displayEmpty
                              >
                                <MenuItem value="" disabled>
                                  Select...
                                </MenuItem>
                                <MenuItem value="Goodie">Goodie</MenuItem>
                                <MenuItem value="Voucher">Voucher</MenuItem>
                                <MenuItem value="Coupon">Coupon</MenuItem>
                              </Select>
                              {errors.offerType && (
                                <FormHelperText>
                                  {errors.offerType}
                                </FormHelperText>
                              )}
                            </FormControl>
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="description"
                              value={formData.description}
                              onChange={handleChange}
                              error={!!errors.description}
                              helperText={errors.description}
                            />
                          </TableCell>
                          <TableCell>
                            <FormControl
                              fullWidth
                              size="small"
                              error={!!errors.vendor}
                            >
                              <Select
                                name="vendor"
                                value={formData.vendor}
                                onChange={handleSelectChange}
                                displayEmpty
                              >
                                <MenuItem value="" disabled>
                                  Select...
                                </MenuItem>
                                {mockVendorData.map((v) => (
                                  <MenuItem
                                    key={v.vendorName}
                                    value={v.vendorName}
                                  >
                                    {v.vendorName}
                                  </MenuItem>
                                ))}
                              </Select>
                              {errors.vendor && (
                                <FormHelperText>{errors.vendor}</FormHelperText>
                              )}
                            </FormControl>
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="contactInfo"
                              value={formData.contactInfo}
                              disabled
                              placeholder="Auto Fill"
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="mailId"
                              value={formData.mailId}
                              disabled
                              placeholder="Auto Fill"
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="stock"
                              type="number"
                              value={formData.stock}
                              onChange={handleChange}
                              error={!!errors.stock}
                              helperText={errors.stock}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              name="threshold"
                              type="number"
                              value={formData.threshold}
                              onChange={handleChange}
                              error={!!errors.threshold}
                              helperText={errors.threshold}
                            />
                          </TableCell>
                          <TableCell>
                            <Switch
                              className="custom-promo-switch"
                              checked={formData.status === "Active"}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  status: e.target.checked
                                    ? "Active"
                                    : "Inactive",
                                }))
                              }
                            />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </Box>
                </CardContent>
                <Box className="modal-footer-pro-inv">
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
      <Box className="modal-container-del-pro-inv">
        <Card className="modal-card-del-pro-inv">
          <Box className="modal-header-del-pro-inv">
            <Typography variant="h6" className="modal-title-del-pro-inv">
              Confirm Deletion
            </Typography>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          <CardContent>
            <Typography>
              Are you sure you want to delete this item?
            </Typography>
          </CardContent>
          <Box className="modal-footer-del-pro-inv">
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

const PromotionalInventoryCard: React.FC = () => {
  const [inventory, setInventory] =
    useState<InventoryItem[]>(initialInventoryData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemSkuToDelete, setItemSkuToDelete] = useState<string | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    if (severity !== "error") {
      setIsAlertVisible(true);
      setAlertMessage(message);
      setAlertSeverity(severity);
    }
  };

  const handleOpenModal = (item: InventoryItem | null = null) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSaveItem = (itemToSave: InventoryItem) => {
    const exists = inventory.some(
      (item) => item.sku === itemToSave.sku && itemToSave.sku !== editingItem?.sku
    );
    if (exists) {
      return;
    }

    if (editingItem) {
      setInventory(
        inventory.map((item) =>
          item.sku === editingItem.sku ? itemToSave : item
        )
      );
      showAlert("Item updated successfully!", "success");
    } else {
      setInventory([...inventory, itemToSave]);
      showAlert("Item added successfully!", "success");
    }
    handleCloseModal();
  };

  const handleDeleteItem = (sku: string) => {
    setItemSkuToDelete(sku);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemSkuToDelete) {
      setInventory(inventory.filter((item) => item.sku !== itemSkuToDelete));
      showAlert("Item deleted successfully!", "success");
      setDeleteModalOpen(false);
      setItemSkuToDelete(null);
    }
  };

  const renderMedia = (item: InventoryItem) => {
    if (typeof item.image === "string") {
      return (
        <img
          src={item.image}
          alt={item.itemName}
          className="promo-item-image"
        />
      );
    } else if (item.image instanceof File) {
      const isVideo = item.image.type.startsWith("video/");
      const url = URL.createObjectURL(item.image);
      return isVideo ? (
        <video src={url} className="promo-item-image" controls />
      ) : (
        <img src={url} alt={item.itemName} className="promo-item-image" />
      );
    }
    return null;
  };

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="promo-inventory-card">
        <Typography
          variant="h6"
          component="h2"
          className="promo-inventory-title"
        >
          Promotional Inventory - Settings
        </Typography>
        <TableContainer component={Paper} className="promo-table-container">
          <Table aria-label="promotional inventory table">
            <TableHead>
              <TableRow className="promo-table-header">
                <TableCell>Item Name</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Offer Type</TableCell>
                <TableCell>Image/Video</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Vendor</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Threshold Alert</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {inventory.map((row) => (
                <TableRow key={row.sku}>
                  <TableCell component="th" scope="row">
                    {row.itemName}
                  </TableCell>
                  <TableCell>{row.sku}</TableCell>
                  <TableCell>{row.offerType}</TableCell>
                  <TableCell>{renderMedia(row)}</TableCell>
                  <TableCell>{row.description}</TableCell>
                  <TableCell>{row.vendor}</TableCell>
                  <TableCell>{row.stock}</TableCell>
                  <TableCell>{row.threshold}</TableCell>
                  <TableCell>
                    <StatusIndicator status={row.status} />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenModal(row)}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteItem(row.sku)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Box className="promo-add-button-container">
          <Button
            variant="contained"
            startIcon={<Add />}
            className="promo-add-button"
            onClick={() => handleOpenModal()}
          >
            Add
          </Button>
        </Box>
      </Card>
      <AddInventoryItemModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveItem}
        itemToEdit={editingItem}
      />
      <DeleteConfirmationModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
      />
    </>
  );
};

export default PromotionalInventoryCard;