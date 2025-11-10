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
  Autocomplete,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./PromotionalInventoryCard.scss";
import {
  apiGet,
  apiPost,
  apiDelete,
  apiPut,
} from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import { useDebounce } from "use-debounce";

interface InventoryItem {
  id: number;
  itemName: string;
  sku: string;
  offerType: "Goodie" | "Voucher" | "Coupon" | "";
  fileUrl: string | File;
  expiryDate: string | Date | null; // Added expiry date
  description: string;
  vendorId: number | null;
  vendorName: string;
  contactInfo?: string;
  mailId?: string;
  stock: number;
  thresholdAlert: number;
  status: boolean;
}

interface VendorData {
  id: number;
  vendorName: string;
  contactPerson: string;
  contactInfo: string;
  mailId: string;
  suppliedItems: string[];
  status: boolean;
}

interface PromotionalInventoryCardProps {
  branchId: number | null;
  setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

// const mockVendorData = [
//   {
//     vendorName: "FitBrand",
//     contactInfo: "9876543210",
//     mailId: "fitbrand@xyz.com",
//   },
//   {
//     vendorName: "VouchSafe",
//     contactInfo: "9876543211",
//     mailId: "ananya@vouchsafe.com",
//   },
//   {
//     vendorName: "GymPromoWorks",
//     contactInfo: "9876543212",
//     mailId: "promos@gpw.com",
//   },
// ];

// const initialInventoryData: InventoryItem[] = [
//   {
//     itemName: "Gym Shaker Bottle",
//     sku: "SKU-GYM-SH01",
//     offerType: "Goodie",
//     image: "../../../../../../../src/assets/media/images/shaker.png",
//     description: "Branded Bottle",
//     vendor: "FitBrand",
//     contactInfo: "9876543210",
//     mailId: "fitbrand@xyz.com",
//     stock: 120,
//     threshold: 20,
//     status: "Active",
//   },
//   {
//     itemName: "₹200 Voucher",
//     sku: "SKU-PRT-P02",
//     offerType: "Voucher",
//     image: "../../../../../../../src/assets/media/images/voucher.jpeg",
//     description: "Redeem on class",
//     vendor: "VouchSafe",
//     contactInfo: "9876543211",
//     mailId: "ananya@vouchsafe.com",
//     stock: 80,
//     threshold: 10,
//     status: "Inactive",
//   },
//   {
//     itemName: "Gym T-Shirt",
//     sku: "SKU-TSH-L-01",
//     offerType: "Goodie",
//     image: "../../../../../../../src/assets/media/images/goodies.png",
//     description: "XL Dry Fit",
//     vendor: "FitBrand",
//     contactInfo: "9876543210",
//     mailId: "fitbrand@xyz.com",
//     stock: 60,
//     threshold: 15,
//     status: "Active",
//   },
// ];

const AddInventoryItemModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (item: InventoryItem) => void;
  itemToEdit: InventoryItem | null;
  branchId: number | null;
}> = ({ open, onClose, onSave, itemToEdit, branchId }) => {
  const initialFormState: Omit<InventoryItem, "id"> = {
    itemName: "",
    sku: "",
    offerType: "",
    fileUrl: "",
    expiryDate: null, // Added expiry date
    description: "",
    vendorId: null,
    vendorName: "",
    contactInfo: "",
    mailId: "",
    stock: 0,
    thresholdAlert: 0,
    status: true,
  };

  const [searchVendor, setSearchVendor] = useState("");
  const [debouncedSearchQuery] = useDebounce(searchVendor, 500);
  const [formData, setFormData] = useState<
    Omit<InventoryItem, "id"> | InventoryItem
  >(initialFormState);
  const [fileName, setFileName] = useState<string>("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [vendors, setVendors] = useState<VendorData[]>([]);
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

  useEffect(() => {
    const vendorDetails = vendors.find((v) => v.id === formData.vendorId);
    if (vendorDetails) {
      setFormData((prev) => ({
        ...prev,
        vendorName: vendorDetails.vendorName,
        contactInfo: vendorDetails.contactInfo,
        mailId: vendorDetails.mailId,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        vendorName: "",
        contactInfo: "",
        mailId: "",
      }));
    }
  }, [formData.vendorId]);

  useEffect(() => {
    console.log("Item to Edit:", itemToEdit);
    if (itemToEdit) {
      setFormData(itemToEdit);
      if (itemToEdit.fileUrl && typeof itemToEdit.fileUrl === "string") {
        const imageName = itemToEdit.fileUrl.split("/").pop() || "image";
        setFileName(imageName);
      }
    } else {
      setFormData(initialFormState);
      setFileName("");
    }
    setErrors({});
  }, [itemToEdit, open]);

  const fetchVendorItems = () => {
    if (branchId === null) return;

    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    params.append("search", debouncedSearchQuery);
    // params.append("limit", "10");

    apiGet(`${API.GET_VENDOR_ITEMS_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data.vendors)) {
          const uniqueVendors = res.data.vendors.filter(
            (vendor: any, index: number, self: any[]) =>
              index === self.findIndex((v) => v.id === vendor.id)
          );
          console.log("Fetched Vendors:", uniqueVendors);
          setVendors(uniqueVendors);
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

  useEffect(() => {
    if (open && branchId !== null) {
      fetchVendorItems();
    }
  }, [branchId, debouncedSearchQuery, open]);

  const validate = (): boolean => {
    const tempErrors: { [key: string]: string } = {};
    if (!formData.itemName.trim())
      tempErrors.itemName = "Item name is required.";
    if (!formData.sku.trim()) tempErrors.sku = "SKU is required.";
    if (!formData.fileUrl) tempErrors.fileUrl = "Image/Video is required.";
    if (!formData.offerType) tempErrors.offerType = "Offer type is required.";
    if (!formData.description.trim())
      tempErrors.description = "Description is required.";
    if (!formData.vendorName) tempErrors.vendorName = "Vendor is required.";
    if (formData.stock <= 0) tempErrors.stock = "Stock must be positive.";
    if (formData.thresholdAlert <= 0)
      tempErrors.thresholdAlert = "Threshold must be positive.";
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
        setFormData((prev) => ({ ...prev, fileUrl: file }));
        if (errors.fileUrl) {
          setErrors((prev) => ({ ...prev, fileUrl: "" }));
        }
      } else {
        setErrors((prev) => ({
          ...prev,
          fileUrl: "Only image and video files are supported.",
        }));
      }
    }
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, status: e.target.checked }));
  };

  const handleSave = () => {
    if (validate()) {
      const finalInventoryItem: InventoryItem = {
        ...initialFormState,
        ...formData,
        id: (formData as InventoryItem).id || Date.now(),
      };
      onSave(finalInventoryItem);
    }
  };

  const isEditMode = itemToEdit !== null;

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Modal
        open={open}
        onClose={onClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{ backdrop: { timeout: 500 } }}
        className="promotional-inventory-modal"
      >
        <Fade in={open}>
          <Box className="modal-container">
            <Card className="modal-card">
              <Box className="modal-header">
                <Typography variant="h6" className="modal-title">
                  {isEditMode
                    ? "Edit Promotional Item"
                    : "Add Promotional Item"}
                </Typography>
                <IconButton onClick={onClose} size="small">
                  <CloseIcon />
                </IconButton>
              </Box>
              <CardContent>
                <Card className="inner-card">
                  <CardContent>
                    <Box className="vendor-table-card">
                      <Table className="vendor-modal-table">
                        <TableHead>
                          <TableRow>
                            <TableCell>Vendor</TableCell>
                            <TableCell>Contact Info</TableCell>
                            <TableCell>Mail ID</TableCell>
                            <TableCell>Item Name</TableCell>
                            <TableCell>SKU</TableCell>
                            <TableCell>Image/Video</TableCell>
                            <TableCell>Expiry Date</TableCell>
                            <TableCell>Offer Type</TableCell>
                            <TableCell>Description</TableCell>
                            <TableCell>Stock</TableCell>
                            <TableCell>Threshold</TableCell>
                            <TableCell>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          <TableRow>
                            <TableCell>
                              <Autocomplete
                                size="small"
                                options={vendors}
                                getOptionLabel={(option) => option.vendorName}
                                value={
                                  vendors.find(
                                    (v) => v.id === formData.vendorId
                                  ) || null
                                }
                                onChange={(_, newValue) => {
                                  handleSelectChange({
                                    target: {
                                      name: "vendorId",
                                      value: newValue ? newValue.id : "",
                                    },
                                  } as React.ChangeEvent<{ name?: string; value: unknown }>);
                                  setSearchVendor(
                                    newValue ? newValue.vendorName : ""
                                  );
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Select..."
                                    error={!!errors.vendorName}
                                    helperText={errors.vendorName}
                                  />
                                )}
                              />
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
                              <Autocomplete
                                size="small"
                                options={
                                  vendors.find(
                                    (v) => v.id === formData.vendorId
                                  )?.suppliedItems || []
                                }
                                value={formData.itemName || null}
                                onChange={(_, newValue) => {
                                  handleSelectChange({
                                    target: {
                                      name: "itemName",
                                      value: newValue || "",
                                    },
                                  } as React.ChangeEvent<{ name?: string; value: unknown }>);
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Select..."
                                    error={!!errors.itemName}
                                    helperText={errors.itemName}
                                  />
                                )}
                                disabled={!formData.vendorId}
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
                                <Typography variant="body2">
                                  {fileName}
                                </Typography>
                              )}
                              {errors.fileUrl && (
                                <Typography
                                  color="error"
                                  variant="caption"
                                  display="block"
                                >
                                  {errors.fileUrl}
                                </Typography>
                              )}
                            </TableCell>
                            {/* Added Expiry Date Picker */}
                            <TableCell>
                              <TextField
                                size="small"
                                name="expiryDate"
                                type="date"
                                value={
                                  formData.expiryDate
                                    ? new Date(formData.expiryDate)
                                        .toISOString()
                                        .split("T")[0]
                                    : ""
                                }
                                onChange={handleChange}
                                error={!!errors.expiryDate}
                                helperText={errors.expiryDate}
                                InputLabelProps={{
                                  shrink: true,
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <FormControl
                                fullWidth
                                size="small"
                                error={!!errors.offerType}
                              >
                                <Select
                                  name="offerType"
                                  value={
                                    formData.offerType?.toLowerCase() || ""
                                  }
                                  onChange={(e) =>
                                    handleSelectChange(
                                      e as React.ChangeEvent<{
                                        name?: string;
                                        value: unknown;
                                      }>
                                    )
                                  }
                                  displayEmpty
                                >
                                  <MenuItem value="" disabled>
                                    Select...
                                  </MenuItem>
                                  <MenuItem value="goodie">Goodie</MenuItem>
                                  <MenuItem value="voucher">Voucher</MenuItem>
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
                                name="thresholdAlert"
                                type="number"
                                value={formData.thresholdAlert}
                                onChange={handleChange}
                                error={!!errors.thresholdAlert}
                                helperText={errors.thresholdAlert}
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
    </>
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
            <Typography>Are you sure you want to delete this item?</Typography>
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

const PromotionalInventoryCard: React.FC<PromotionalInventoryCardProps> = ({
  branchId,
  setIsDataChanged,
}) => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemIdToDelete, setItemIdToDelete] = useState<number | null>(null);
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
    const exists = inventory.some((item) => item.sku === itemToSave.sku);

    if (exists) {
      // setInventory(
      //   inventory.map((item) =>
      //     item.sku === editingItem.sku ? itemToSave : item
      //   )
      // );
      handleUpdateInventoryItem(itemToSave.id, itemToSave);

      // showAlert("Item updated successfully!", "success");
    } else {
      // setInventory([...inventory, itemToSave]);
      handleCreateInventoryItem(itemToSave);
      // showAlert("Item added successfully!", "success");
    }
  };

  const handleDeleteItem = (id: number) => {
    setItemIdToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemIdToDelete !== null) {
      apiDelete(`${API.DELETE_INVENTORY_ITEM_API}/${itemIdToDelete}`)
        .then((res) => {
          if (res?.status?.code === 1000) {
            // showAlert("Inventory item deleted successfully!", "success");
            fetchInventoryItems();
            setIsDataChanged(true);
          } else {
            showAlert(
              res?.status?.message || "Failed to delete inventory item.",
              "error"
            );
          }
        })
        .catch(() => {
          showAlert(
            "Error occurred while deleting inventory item. Please try again later.",
            "error"
          );
        });
      setDeleteModalOpen(false);
      setItemIdToDelete(null);
    }
  };

  const renderMedia = (item: InventoryItem) => {
    if (typeof item.fileUrl === "string") {
      return (
        <img
          src={item.fileUrl}
          alt={item.itemName}
          className="promo-item-image"
        />
      );
    } else if (item.fileUrl instanceof File) {
      const isVideo = item.fileUrl.type.startsWith("video/");
      const url = URL.createObjectURL(item.fileUrl);
      return isVideo ? (
        <video src={url} className="promo-item-image" controls />
      ) : (
        <img src={url} alt={item.itemName} className="promo-item-image" />
      );
    }
    return null;
  };

  const handleCreateInventoryItem = (itemData: InventoryItem) => {
    const params = new URLSearchParams();
    params.append("itemName", itemData.itemName);
    params.append("sku", itemData.sku);
    params.append("offerType", itemData.offerType.toLowerCase());
    params.append("description", itemData.description);
    params.append("vendorId", itemData.vendorId?.toString() || "");
    params.append("branchId", branchId?.toString() || "");
    params.append("stock", itemData.stock.toString());
    params.append("thresholdAlert", itemData.thresholdAlert.toString());
    params.append("status", itemData.status ? "true" : "false");
    params.append("expiryDate", (itemData.expiryDate as string) || ""); // Added expiry date

    const formData = new FormData();
    if (itemData.fileUrl instanceof File) {
      formData.append("file", itemData.fileUrl);
    }

    apiPost(`${API.CREATE_INVENTORY_ITEM_API}?${params.toString()}`, formData, {
      "Content-Type": "multipart/form-data",
    })
      .then((res) => {
        if (res?.status?.code === 1000) {
          handleCloseModal();
          fetchInventoryItems();
          setIsDataChanged(true);
        } else {
          showAlert(
            res?.status?.message || "Failed to create inventory item.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while creating inventory item. Please try again later.",
          "error"
        );
      });
  };

  const handleUpdateInventoryItem = (
    itemId: number,
    itemData: InventoryItem
  ) => {
    // const formData = new FormData();

    // formData.append("itemName", itemData.itemName);
    // formData.append("sku", itemData.sku);
    // formData.append("offerType", itemData.offerType);
    // formData.append("description", itemData.description);
    // formData.append("vendorId", itemData.vendorId?.toString() || "");
    // formData.append("branchId", branchId?.toString() || "");
    // formData.append("stock", itemData.stock.toString());
    // formData.append("thresholdAlert", itemData.thresholdAlert.toString());
    // formData.append("status", itemData.status ? "true" : "false");

    // if (itemData.fileUrl instanceof File) {
    //   formData.append("fileUrl", itemData.fileUrl);
    // } else if (
    //   typeof itemData.fileUrl === "string" &&
    //   itemData.fileUrl.trim()
    // ) {
    //   formData.append("fileUrl", itemData.fileUrl);
    // }

    const params = new URLSearchParams();
    params.append("itemName", itemData.itemName);
    params.append("sku", itemData.sku);
    params.append("offerType", itemData.offerType.toLowerCase());
    params.append("description", itemData.description);
    params.append("vendorId", itemData.vendorId?.toString() || "");
    params.append("branchId", branchId?.toString() || "");
    params.append("stock", itemData.stock.toString());
    params.append("thresholdAlert", itemData.thresholdAlert.toString());
    params.append("status", itemData.status ? "true" : "false");
    params.append("expiryDate", (itemData.expiryDate as string) || ""); // Added expiry date

    const formData = new FormData();
    if (itemData.fileUrl instanceof File) {
      formData.append("file", itemData.fileUrl);
    }

    apiPut(
      `${API.UPDATE_INVENTORY_ITEM_API}/${itemId}?${params.toString()}`,
      formData,
      {
        "Content-Type": "multipart/form-data",
      }
    )
      .then((res) => {
        if (res?.status?.code === 1000) {
          handleCloseModal();
          fetchInventoryItems();
          setIsDataChanged(true);
        } else {
          showAlert(
            res?.status?.message || "Failed to update inventory item.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while updating inventory item. Please try again later.",
          "error"
        );
      });
  };

  const fetchInventoryItems = () => {
    if (!branchId) {
      showAlert("Branch ID is required to fetch inventory items.", "error");
      return;
    }

    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    // params.append("search", search || "");

    apiGet(`${API.GET_INVENTORY_ITEMS_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data.items)) {
          setInventory(res.data.items);
        } else {
          setInventory([]);
          showAlert(
            res?.status?.message || "Failed to fetch inventory items.",
            "error"
          );
        }
      })
      .catch(() => {
        setInventory([]);
        showAlert(
          "Error occurred while fetching inventory items. Please try again later.",
          "error"
        );
      });
  };

  useEffect(() => {
    if (branchId !== null) {
      fetchInventoryItems();
    }
  }, [branchId]);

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
                <TableCell>Expiry Date</TableCell>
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
                <TableRow key={row.id}>
                  <TableCell component="th" scope="row">
                    {row.itemName}
                  </TableCell>
                  <TableCell>{row.sku}</TableCell>
                  <TableCell>
                    {row.offerType
                      ? row.offerType.charAt(0).toUpperCase() +
                        row.offerType.slice(1)
                      : ""}
                  </TableCell>

                  <TableCell>{renderMedia(row)}</TableCell>
                  {/* Added Expiry Date display */}
                  <TableCell>
                    {row.expiryDate
                      ? new Date(row.expiryDate).toLocaleDateString()
                      : "N/A"}
                  </TableCell>
                  <TableCell>{row.description}</TableCell>
                  <TableCell>{row.vendorName}</TableCell>
                  <TableCell>{row.stock}</TableCell>
                  <TableCell>{row.thresholdAlert}</TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Box
                        sx={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          bgcolor: row.status ? "green" : "red",
                          mr: 1,
                        }}
                      />
                      <span>{row.status ? "Active" : "Inactive"}</span>
                    </Box>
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
                      onClick={() => handleDeleteItem(row.id)}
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
        branchId={branchId}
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