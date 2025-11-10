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
  Popover,
  Select,
  MenuItem,
  TextField,
  SelectChangeEvent,
  Autocomplete,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { StaticDatePicker } from "@mui/x-date-pickers/StaticDatePicker";
import dayjs, { Dayjs } from "dayjs";
import {
  getStartOfDayTimestamp,
  parseAndFormatUTCDateTime,
} from "../../../../../../utils/TimeUtils";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./OperationalInventoryEquiment.scss";
import {
  apiGet,
  apiDelete,
  apiPost,
  apiPut,
} from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import { useDebounce } from "use-debounce";

interface OperationalInventoryEquimentProps {
  branchId: number | null;
  setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

interface VendorData {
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

interface EquipmentItem {
  id: number;
  equipmentName: string;
  price: number;
  category: string;
  fileUrl: string | File;
  vendorId: number | null;
  vendorName: string;
  contactInfo?: string;
  mailId?: string;
  purchaseDate: Dayjs | null | number;
  warrantyExpiry: Dayjs | null | number;
  maintenanceSchedule: Dayjs | null | number;
  area: string;
  stock: number;
  status: string;
}

const statusMap: Record<string, string> = {
  Active: "Active",
  Maintenance: "Maintenance",
  "Not Found": "NotFound",
  "Replacement Required": "ReplacementRequired",
  Decommissioned: "Decommissioned",
};

// const initialInventoryData: EquipmentItem[] = [
//   {
//     id: 1,
//     name: "Treadmill Pro",
//     category: "Cardio",
//     image: "../../../../../../../src/assets/media/images/treadmill.jpeg",
//     vendor: "Life Fitness",
//     purchaseDate: dayjs("2025-06-15"),
//     warrantyExpiry: dayjs("2025-09-15"),
//     maintenanceSchedule: dayjs("2026-09-15"),
//     area: "Floor 1",
//     stock: 5,
//     status: "Active",
//   },
//   {
//     id: 2,
//     name: "Dumbbells Set",
//     category: "Weights",
//     image: "../../../../../../../src/assets/media/images/Dumbbells Set.jpeg",
//     vendor: "Rogue",
//     purchaseDate: dayjs("2025-06-15"),
//     warrantyExpiry: dayjs("2025-09-15"),
//     maintenanceSchedule: dayjs("2026-09-15"),
//     area: "Floor 2",
//     stock: 20,
//     status: "Maintenance",
//   },
//   {
//     id: 3,
//     name: "Yoga Mats",
//     category: "Accessories",
//     image: "../../../../../../../src/assets/media/images/Yoga Mats.jpeg",
//     vendor: "Reebok",
//     purchaseDate: dayjs("2025-06-15"),
//     warrantyExpiry: dayjs("2025-09-15"),
//     maintenanceSchedule: dayjs("2026-09-15"),
//     area: "Floor 2",
//     stock: 20,
//     status: "Not Found",
//   },
// ];

const StatusIndicator = ({ status }: { status: string }) => {
  const statusClass = status.toLowerCase().replace(" ", "-");
  return (
    <Box className={`status-indicator ${statusClass}`}>
      <span className="status-dot" />
      <Typography variant="body2">{status}</Typography>
    </Box>
  );
};

const AddEquipmentModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (item: EquipmentItem) => void;
  itemToEdit: EquipmentItem | null;
  branchId: number | null;
}> = ({ open, onClose, onSave, itemToEdit, branchId }) => {
  const initialFormState: Omit<EquipmentItem, "id"> = {
    equipmentName: "",
    price: 0,
    category: "",
    fileUrl: "",
    vendorId: null,
    vendorName: "",
    contactInfo: "",
    mailId: "",
    purchaseDate: null,
    warrantyExpiry: null,
    maintenanceSchedule: null,
    area: "",
    stock: 0,
    status: "Active",
  };

  const [formData, setFormData] = useState<
    Omit<EquipmentItem, "id"> | EquipmentItem
  >(initialFormState);
  const [fileName, setFileName] = useState<string>("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [activePicker, setActivePicker] = useState<string | null>(null);
  const [searchVendor, setSearchVendor] = useState("");
  const [debouncedSearchQuery] = useDebounce(searchVendor, 500);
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

  const categories = ["Cardio", "Weights", "Accessories"];
  const areas = ["Floor 1", "Floor 2", "Studio A", "Studio B", "Outdoor Area"];
  const statuses = Object.keys(statusMap);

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
    if (itemToEdit) {
      setFormData(itemToEdit);
      if (itemToEdit.fileUrl && typeof itemToEdit.fileUrl === "string") {
        setFileName(itemToEdit.fileUrl.split("/").pop() || "image");
      } else if (itemToEdit.fileUrl instanceof File) {
        setFileName(itemToEdit.fileUrl.name);
      }
    } else {
      setFormData(initialFormState);
      setFileName("");
    }
    setErrors({});
  }, [itemToEdit, open]);

  const validate = (): boolean => {
    const tempErrors: { [key: string]: string } = {};
    if (!formData.equipmentName.trim())
      tempErrors.equipmentName = "Name is required.";
    if (formData.price <= 0)
      tempErrors.price = "Price must be a positive number.";
    if (!formData.category) tempErrors.category = "Category is required.";
    if (!formData.fileUrl) tempErrors.fileUrl = "Image/Video is required.";
    if (!formData.vendorName) tempErrors.vendorName = "Vendor is required.";
    if (!formData.purchaseDate)
      tempErrors.purchaseDate = "Purchase date is required.";
    if (!formData.warrantyExpiry)
      tempErrors.warrantyExpiry = "Warranty expiry is required.";
    if (!formData.maintenanceSchedule)
      tempErrors.maintenanceSchedule = "Maintenance schedule is required.";
    if (!formData.area) tempErrors.area = "Area is required.";
    if (formData.stock <= 0)
      tempErrors.stock = "Stock must be a positive number.";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      | SelectChangeEvent<string>
  ) => {
    const { name, value } = e.target;
    const fieldName = name as keyof EquipmentItem;
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: "" }));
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

  const handleSave = () => {
    if (validate()) {
      const finalEquipmentItem: EquipmentItem = {
        ...initialFormState,
        ...formData,
        id: (formData as EquipmentItem).id || Date.now(),
      };
      onSave(finalEquipmentItem);
    }
  };

  const handlePickerOpen = (
    event: React.MouseEvent<HTMLElement>,
    pickerName: string
  ) => {
    setAnchorEl(event.currentTarget);
    setActivePicker(pickerName);
  };

  const handlePickerClose = () => {
    setAnchorEl(null);
    setActivePicker(null);
  };

  const handleDateChange = (newDate: Dayjs | null) => {
    if (!activePicker) return;
    setFormData((prev) => ({ ...prev, [activePicker]: newDate }));
    if (errors[activePicker]) {
      setErrors((prev) => ({ ...prev, [activePicker]: "" }));
    }
  };

  const getPickerValue = () => {
    if (!activePicker) return null;
    return (formData as EquipmentItem)[
      activePicker as keyof EquipmentItem
    ] as Dayjs | null;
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

  useEffect(() => {
    if (open && branchId !== null) {
      fetchVendorEquipments();
    }
  }, [branchId, debouncedSearchQuery, open]);

  const isPickerOpen = Boolean(anchorEl);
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
      >
        <Fade in={open}>
          <Box className="modal-container-opr-inv">
            <Card className="modal-card-opr-inv">
              <Box className="modal-header-opr-inv">
                <Typography variant="h6" className="modal-title-opr-inv">
                  {isEditMode ? "Edit Equipment" : "Add Equipment"}
                </Typography>
                <IconButton onClick={onClose} size="small">
                  <CloseIcon />
                </IconButton>
              </Box>
              <CardContent>
                <Card className="inner-card-opr-inv">
                  <CardContent>
                    <Box className="vendor-table-card-opr-inv">
                      <Table className="vendor-modal-table-opr-inv">
                        <TableHead>
                          <TableRow>
                            <TableCell>Vendor</TableCell>
                            <TableCell>Contact Info</TableCell>
                            <TableCell>Mail ID</TableCell>
                            <TableCell>Equipment Name</TableCell>
                            <TableCell>Price</TableCell>
                            <TableCell>Category</TableCell>
                            <TableCell>Image/Video</TableCell>
                            <TableCell>Purchase Date</TableCell>
                            <TableCell>Warranty Expiry</TableCell>
                            <TableCell>Maintenance Schedule</TableCell>
                            <TableCell>Assigned Area</TableCell>
                            <TableCell>No of Stock</TableCell>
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
                                  handleChange({
                                    target: {
                                      name: "vendorId",
                                      value: newValue ? newValue.id : "",
                                    },
                                  } as unknown as React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>);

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
                                  )?.suppliedEquipment || []
                                }
                                value={formData.equipmentName || null}
                                onChange={(_, newValue) => {
                                  handleChange({
                                    target: {
                                      name: "equipmentName",
                                      value: newValue || "",
                                    },
                                  } as React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>);
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Select..."
                                    error={!!errors.equipmentName}
                                    helperText={errors.equipmentName}
                                    required
                                  />
                                )}
                                disabled={!formData.vendorId}
                              />
                            </TableCell>
                            <TableCell>
                              <TextField
                                size="small"
                                name="price"
                                type="number"
                                value={formData.price}
                                onChange={handleChange}
                                error={!!errors.price}
                                helperText={errors.price}
                                required
                                InputProps={{ inputProps: { min: 1 } }}
                              />
                            </TableCell>
                            <TableCell className="category-cell-opr-inv">
                              <Select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                displayEmpty
                                fullWidth
                                size="small"
                                className="category-dropdown-opr-inv"
                                error={!!errors.category}
                                required
                              >
                                <MenuItem value="" disabled>
                                  Select
                                </MenuItem>
                                {categories.map((cat) => (
                                  <MenuItem key={cat} value={cat}>
                                    {cat}
                                  </MenuItem>
                                ))}
                              </Select>
                              {errors.category && (
                                <Typography
                                  color="error"
                                  variant="caption"
                                  display="block"
                                >
                                  {errors.category}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button
                                className="image-upload-cell-opr-inv"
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

                            <TableCell
                              onClick={(e) =>
                                handlePickerOpen(e, "purchaseDate")
                              }
                              className="date-picker-cell-opr-inv"
                            >
                              <Box className="date-picker-content-opr-inv">
                                <CalendarTodayIcon fontSize="small" />
                                {isEditMode
                                  ? formData.purchaseDate
                                    ? parseAndFormatUTCDateTime(
                                        Number(formData.purchaseDate)
                                      ).date
                                    : "Select Date"
                                  : formData.purchaseDate
                                  ? dayjs(formData.purchaseDate).format(
                                      "DD/MM/YYYY"
                                    )
                                  : "Select Date"}
                              </Box>
                              {errors.purchaseDate && (
                                <Typography
                                  color="error"
                                  variant="caption"
                                  display="block"
                                >
                                  {errors.purchaseDate}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell
                              onClick={(e) =>
                                handlePickerOpen(e, "warrantyExpiry")
                              }
                              className="date-picker-cell-opr-inv"
                            >
                              <Box className="date-picker-content-opr-inv">
                                <CalendarTodayIcon fontSize="small" />
                                {isEditMode
                                  ? formData.warrantyExpiry
                                    ? parseAndFormatUTCDateTime(
                                        Number(formData.warrantyExpiry)
                                      ).date
                                    : "Select Date"
                                  : formData.warrantyExpiry
                                  ? dayjs(formData.warrantyExpiry).format(
                                      "DD/MM/YYYY"
                                    )
                                  : "Select Date"}
                              </Box>
                              {errors.warrantyExpiry && (
                                <Typography
                                  color="error"
                                  variant="caption"
                                  display="block"
                                >
                                  {errors.warrantyExpiry}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell
                              onClick={(e) =>
                                handlePickerOpen(e, "maintenanceSchedule")
                              }
                              className="date-picker-cell-opr-inv"
                            >
                              <Box className="date-picker-content-opr-inv">
                                <CalendarTodayIcon fontSize="small" />
                                {isEditMode
                                  ? formData.maintenanceSchedule
                                    ? parseAndFormatUTCDateTime(
                                        Number(formData.maintenanceSchedule)
                                      ).date
                                    : "Select Date"
                                  : formData.maintenanceSchedule
                                  ? dayjs(formData.maintenanceSchedule).format(
                                      "DD/MM/YYYY"
                                    )
                                  : "Select Date"}
                              </Box>

                              {errors.maintenanceSchedule && (
                                <Typography
                                  color="error"
                                  variant="caption"
                                  display="block"
                                >
                                  {errors.maintenanceSchedule}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Select
                                name="area"
                                value={formData.area}
                                onChange={handleChange}
                                displayEmpty
                                fullWidth
                                size="small"
                                error={!!errors.area}
                                required
                              >
                                <MenuItem value="" disabled>
                                  Select
                                </MenuItem>
                                {areas.map((area) => (
                                  <MenuItem key={area} value={area}>
                                    {area}
                                  </MenuItem>
                                ))}
                              </Select>
                              {errors.area && (
                                <Typography
                                  color="error"
                                  variant="caption"
                                  display="block"
                                >
                                  {errors.area}
                                </Typography>
                              )}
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
                                required
                                InputProps={{ inputProps: { min: 1 } }}
                              />
                            </TableCell>
                            <TableCell>
                              <Select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                size="small"
                                fullWidth
                              >
                                {statuses.map((status) => (
                                  <MenuItem key={status} value={status}>
                                    {status}
                                  </MenuItem>
                                ))}
                              </Select>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </Box>
                  </CardContent>
                  <Box className="modal-footer-opr-inv">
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

      <Popover
        open={isPickerOpen}
        anchorEl={anchorEl}
        onClose={handlePickerClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <StaticDatePicker
            value={getPickerValue()}
            onChange={handleDateChange}
            onAccept={handlePickerClose}
            minDate={
              activePicker === "warrantyExpiry"
                ? dayjs(formData.purchaseDate) || undefined
                : undefined
            }
            renderInput={function (): React.ReactElement {
              throw new Error("Function not implemented.");
            }}
          />
        </LocalizationProvider>
      </Popover>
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
      <Box className="modal-container-del-opr-inv">
        <Card className="modal-card-del-opr-inv">
          <Box className="modal-header-del-opr-inv">
            <Typography variant="h6" className="modal-title-del-opr-inv">
              Confirm Deletion
            </Typography>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          <CardContent>
            <Typography>Are you sure you want to delete this item?</Typography>
          </CardContent>
          <Box className="modal-footer-del-opr-inv">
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

const OperationalInventoryEquiment: React.FC<
  OperationalInventoryEquimentProps
> = ({ branchId, setIsDataChanged }) => {
  const [inventory, setInventory] = useState<EquipmentItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EquipmentItem | null>(null);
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
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleOpenModal = (item: EquipmentItem | null = null) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSaveItem = (itemToSave: EquipmentItem) => {
    const exists = inventory.some(
      (item) =>
        item.equipmentName.toLowerCase() ===
        itemToSave.equipmentName.toLowerCase()
    );
    if (exists) {
      handleUpdateInventoryEquipment(itemToSave.id, itemToSave);
      // showAlert("Equipment updated successfully!", "success");
    } else {
      handleCreateInventoryEquipment(itemToSave);
      // showAlert("Equipment added successfully!", "success");
    }
  };

  const handleDeleteItem = (id: number) => {
    setItemIdToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemIdToDelete !== null) {
      apiDelete(`${API.DELETE_INVENTORY_EQUIPMENT_API}/${itemIdToDelete}`)
        .then((res) => {
          if (res?.status?.code === 1000) {
            // showAlert("Inventory item deleted successfully!", "success");
            fetchInventoryEquipments();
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

  const handleCreateInventoryEquipment = (equipmentData: EquipmentItem) => {
    const params = new URLSearchParams();
    params.append("vendorId", equipmentData.vendorId?.toString() || "0");
    params.append(
      "maintenanceSchedule",
      equipmentData.maintenanceSchedule
        ? getStartOfDayTimestamp(
            dayjs(equipmentData.maintenanceSchedule)
          ).toString()
        : "0"
    );
    params.append("area", equipmentData.area || "");
    params.append(
      "purchaseDate",
      equipmentData.purchaseDate
        ? getStartOfDayTimestamp(dayjs(equipmentData.purchaseDate)).toString()
        : "0"
    );
    params.append(
      "warrantyExpiry",
      equipmentData.warrantyExpiry
        ? getStartOfDayTimestamp(dayjs(equipmentData.warrantyExpiry)).toString()
        : "0"
    );
    params.append(
      "status",
      equipmentData.status ? statusMap[equipmentData.status] : "Active"
    );

    params.append("stock", equipmentData.stock?.toString() || "0");
    params.append("price", equipmentData.price?.toString() || "0");
    params.append("equipmentName", equipmentData.equipmentName || "");
    params.append("branchId", branchId?.toString() || "0");
    params.append("category", equipmentData.category || "");

    // File goes in FormData
    const formData = new FormData();
    if (equipmentData.fileUrl instanceof File) {
      formData.append("file", equipmentData.fileUrl);
    } else if (
      typeof equipmentData.fileUrl === "string" &&
      equipmentData.fileUrl.trim()
    ) {
      formData.append("file", equipmentData.fileUrl);
    }

    apiPost(
      `${API.CREATE_INVENTORY_EQUIPMENT_API}?${params.toString()}`,
      formData,
      {
        "Content-Type": "multipart/form-data",
      }
    )
      .then((res) => {
        if (res?.status?.code === 1000) {
          handleCloseModal();
          fetchInventoryEquipments();
          setIsDataChanged(true);
        } else {
          showAlert(
            res?.status?.message || "Failed to create equipment.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while creating equipment. Please try again later.",
          "error"
        );
      });
  };

  const handleUpdateInventoryEquipment = (
    equipment_Id: number,
    equipmentData: EquipmentItem
  ) => {
    const params = new URLSearchParams();
    params.append("vendorId", equipmentData.vendorId?.toString() || "0");
    params.append(
      "maintenanceSchedule",
      equipmentData.maintenanceSchedule
        ? getStartOfDayTimestamp(
            dayjs(equipmentData.maintenanceSchedule)
          ).toString()
        : "0"
    );
    params.append("area", equipmentData.area || "");
    params.append(
      "purchaseDate",
      equipmentData.purchaseDate
        ? getStartOfDayTimestamp(dayjs(equipmentData.purchaseDate)).toString()
        : "0"
    );
    params.append(
      "warrantyExpiry",
      equipmentData.warrantyExpiry
        ? getStartOfDayTimestamp(dayjs(equipmentData.warrantyExpiry)).toString()
        : "0"
    );
    params.append(
      "status",
      equipmentData.status ? statusMap[equipmentData.status] : "Active"
    );

    params.append("stock", equipmentData.stock?.toString() || "0");
    params.append("price", equipmentData.price?.toString() || "0");
    params.append("equipmentName", equipmentData.equipmentName || "");
    params.append("branchId", branchId?.toString() || "0");
    params.append("category", equipmentData.category || "");
    params.append("equipment_Id", equipment_Id?.toString() || "0");

    const formData = new FormData();
    if (equipmentData.fileUrl instanceof File) {
      formData.append("file", equipmentData.fileUrl);
    }

    apiPut(
      `${
        API.UPDATE_INVENTORY_EQUIPMENT_API
      }/${equipment_Id}?${params.toString()}`,
      formData,
      {
        "Content-Type": "multipart/form-data",
      }
    )
      .then((res) => {
        if (res?.status?.code === 1000) {
          handleCloseModal();
          fetchInventoryEquipments();
          setIsDataChanged(true);
        } else {
          showAlert(
            res?.status?.message || "Failed to create equipment.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while creating equipment. Please try again later.",
          "error"
        );
      });
  };

  const renderMedia = (item: EquipmentItem) => {
    if (typeof item.fileUrl === "string") {
      return (
        <img
          src={item.fileUrl}
          alt={item.equipmentName}
          className="item-image"
        />
      );
    } else if (item.fileUrl instanceof File) {
      const isVideo = item.fileUrl.type.startsWith("video/");
      const url = URL.createObjectURL(item.fileUrl);
      return isVideo ? (
        <video src={url} className="item-image" controls />
      ) : (
        <img src={url} alt={item.equipmentName} className="item-image" />
      );
    }
    return null;
  };

  const fetchInventoryEquipments = () => {
    if (branchId === null) return;
    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());

    apiGet(`${API.GET_INVENTORY_EQUIPMENTS_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000) {
          setInventory(
            (res.data.items as EquipmentItem[]).map((item) => ({
              ...item,
              status:
                Object.keys(statusMap).find(
                  (label) =>
                    statusMap[label].toLowerCase() === item.status.toLowerCase()
                ) || item.status,
            }))
          );
        } else {
          setInventory([]);
          showAlert(
            res?.status?.message || "Failed to fetch inventory equipments.",
            "error"
          );
        }
      })
      .catch(() => {
        setInventory([]);
        showAlert(
          "Error occurred while fetching inventory equipments. Please try again later.",
          "error"
        );
      });
  };

  useEffect(() => {
    if (branchId !== null) {
      fetchInventoryEquipments();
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
      <Card className="inventory-card">
        <Typography variant="h6" component="h2" className="inventory-title">
          Operational Inventory - Equipment
        </Typography>
        <TableContainer component={Paper} className="table-container">
          <Table aria-label="operational inventory table">
            <TableHead>
              <TableRow className="table-header">
                <TableCell>Equipment Name</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Image/Video</TableCell>
                <TableCell>Vendor</TableCell>
                <TableCell>Purchase Date</TableCell>
                <TableCell>Warranty Expiry</TableCell>
                <TableCell>Maintenance Schedule</TableCell>
                <TableCell>Area</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {inventory.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.equipmentName}</TableCell>
                  <TableCell>{row.price}</TableCell>
                  <TableCell>{row.category}</TableCell>
                  <TableCell>{renderMedia(row)}</TableCell>
                  <TableCell>{row.vendorName}</TableCell>
                  <TableCell>
                    {parseAndFormatUTCDateTime(Number(row.purchaseDate)).date}
                  </TableCell>
                  <TableCell>
                    {parseAndFormatUTCDateTime(Number(row.warrantyExpiry)).date}
                  </TableCell>
                  <TableCell>
                    {
                      parseAndFormatUTCDateTime(Number(row.maintenanceSchedule))
                        .date
                    }
                  </TableCell>
                  <TableCell>{row.area}</TableCell>
                  <TableCell>{row.stock}</TableCell>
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
        <Box className="add-button-container">
          <Button
            variant="contained"
            startIcon={<Add />}
            className="add-button"
            onClick={() => handleOpenModal()}
          >
            Add
          </Button>
        </Box>
      </Card>
      <AddEquipmentModal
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

export default OperationalInventoryEquiment;