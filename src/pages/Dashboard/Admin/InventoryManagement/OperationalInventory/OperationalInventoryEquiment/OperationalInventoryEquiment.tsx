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
  TextFieldProps,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { StaticDatePicker } from "@mui/x-date-pickers/StaticDatePicker";
import dayjs, { Dayjs } from "dayjs";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./OperationalInventoryEquiment.scss";

interface EquipmentItem {
  id: number;
  name: string;
  category: string;
  image: string | File;
  vendor: string;
  purchaseDate: Dayjs | null;
  warrantyExpiry: Dayjs | null;
  maintenanceSchedule: Dayjs | null;
  area: string;
  stock: number;
  status: "Active" | "Maintenance" | "Not Found" | "Inactive";
}

const initialInventoryData: EquipmentItem[] = [
  {
    id: 1,
    name: "Treadmill Pro",
    category: "Cardio",
    image: "../../../../../../../src/assets/media/images/treadmill.jpeg",
    vendor: "Life Fitness",
    purchaseDate: dayjs("2025-06-15"),
    warrantyExpiry: dayjs("2025-09-15"),
    maintenanceSchedule: dayjs("2026-09-15"),
    area: "Floor 1",
    stock: 5,
    status: "Active",
  },
  {
    id: 2,
    name: "Dumbbells Set",
    category: "Weights",
    image: "../../../../../../../src/assets/media/images/Dumbbells Set.jpeg",
    vendor: "Rogue",
    purchaseDate: dayjs("2025-06-15"),
    warrantyExpiry: dayjs("2025-09-15"),
    maintenanceSchedule: dayjs("2026-09-15"),
    area: "Floor 2",
    stock: 20,
    status: "Maintenance",
  },
  {
    id: 3,
    name: "Yoga Mats",
    category: "Accessories",
    image: "../../../../../../../src/assets/media/images/Yoga Mats.jpeg",
    vendor: "Reebok",
    purchaseDate: dayjs("2025-06-15"),
    warrantyExpiry: dayjs("2025-09-15"),
    maintenanceSchedule: dayjs("2026-09-15"),
    area: "Floor 2",
    stock: 20,
    status: "Not Found",
  },
];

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
}> = ({ open, onClose, onSave, itemToEdit }) => {
  const initialFormState: EquipmentItem = {
    id: 0,
    name: "",
    category: "",
    image: "",
    vendor: "",
    purchaseDate: null,
    warrantyExpiry: null,
    maintenanceSchedule: null,
    area: "",
    stock: 0,
    status: "Active",
  };

  const [formData, setFormData] = useState<EquipmentItem>(initialFormState);
  const [fileName, setFileName] = useState<string>("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [activePicker, setActivePicker] = useState<string | null>(null);


  const categories = ["Cardio", "Weights", "Accessories"];
  const vendors = ["Life Fitness", "Rogue", "Reebok", "Precor", "Technogym"];
  const areas = ["Floor 1", "Floor 2", "Studio A", "Studio B", "Outdoor Area"];
  const statuses: EquipmentItem["status"][] = ["Active", "Maintenance", "Not Found", "Inactive"];

  useEffect(() => {
    if (itemToEdit) {
      setFormData(itemToEdit);
      if (itemToEdit.image && typeof itemToEdit.image === "string") {
        setFileName(itemToEdit.image.split("/").pop() || "image");
      } else if (itemToEdit.image instanceof File) {
        setFileName(itemToEdit.image.name);
      }
    } else {
      setFormData(initialFormState);
      setFileName("");
    }
    setErrors({});
  }, [itemToEdit, open]);

  const validate = (): boolean => {
    const tempErrors: { [key: string]: string } = {};
    if (!formData.name.trim()) tempErrors.name = "Name is required.";
    if (!formData.category) tempErrors.category = "Category is required.";
    if (!formData.image) tempErrors.image = "Image/Video is required.";
    if (!formData.vendor) tempErrors.vendor = "Vendor is required.";
    if (!formData.purchaseDate)
      tempErrors.purchaseDate = "Purchase date is required.";
    if (!formData.warrantyExpiry)
      tempErrors.warrantyExpiry = "Warranty expiry is required.";
    if (!formData.maintenanceSchedule)
      tempErrors.maintenanceSchedule = "Maintenance schedule is required.";
    if (!formData.area) tempErrors.area = "Area is required.";
    if (formData.stock <= 0) tempErrors.stock = "Stock must be a positive number.";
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
    return formData[activePicker as keyof EquipmentItem] as Dayjs | null;
  };

  const isPickerOpen = Boolean(anchorEl);
  const isEditMode = itemToEdit !== null;

  return (
    <>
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
                            <TableCell>Equipment Name</TableCell>
                            <TableCell>Category</TableCell>
                            <TableCell>Image/Video</TableCell>
                            <TableCell>Vendor</TableCell>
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
                              <TextField
                                size="small"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                error={!!errors.name}
                                helperText={errors.name}
                                required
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
                              <Select
                                name="vendor"
                                value={formData.vendor}
                                onChange={handleChange}
                                displayEmpty
                                fullWidth
                                size="small"
                                error={!!errors.vendor}
                                required
                              >
                                <MenuItem value="" disabled>
                                  Select
                                </MenuItem>
                                {vendors.map((vendor) => (
                                  <MenuItem key={vendor} value={vendor}>
                                    {vendor}
                                  </MenuItem>
                                ))}
                              </Select>
                              {errors.vendor && (
                                <Typography
                                  color="error"
                                  variant="caption"
                                  display="block"
                                >
                                  {errors.vendor}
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
                                {formData.purchaseDate
                                  ? formData.purchaseDate.format("DD/MM/YYYY")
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
                                {formData.warrantyExpiry
                                  ? formData.warrantyExpiry.format(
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
                                {formData.maintenanceSchedule
                                  ? formData.maintenanceSchedule.format(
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
            minDate={activePicker === "warrantyExpiry"
              ? formData.purchaseDate || undefined
              : undefined} renderInput={function (): React.ReactElement {
                throw new Error("Function not implemented.");
              } }          />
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
            <Button
              variant="outlined"
              onClick={onClose}
              className="cancel-btn"
            >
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

const OperationalInventoryEquiment: React.FC = () => {
  const [inventory, setInventory] =
    useState<EquipmentItem[]>(initialInventoryData);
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
    if (editingItem) {
      setInventory(
        inventory.map((item) =>
          item.id === editingItem.id ? itemToSave : item
        )
      );
      showAlert("Equipment updated successfully!", "success");
    } else {
      setInventory([...inventory, { ...itemToSave, id: Date.now() }]);
      showAlert("Equipment added successfully!", "success");
    }
    handleCloseModal();
  };

  const handleDeleteItem = (id: number) => {
    setItemIdToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemIdToDelete !== null) {
      setInventory(inventory.filter((item) => item.id !== itemIdToDelete));
      showAlert("Equipment deleted successfully!", "success");
      setDeleteModalOpen(false);
      setItemIdToDelete(null);
    }
  };

  const renderMedia = (item: EquipmentItem) => {
    if (typeof item.image === "string") {
      return <img src={item.image} alt={item.name} className="item-image" />;
    } else if (item.image instanceof File) {
      const isVideo = item.image.type.startsWith("video/");
      const url = URL.createObjectURL(item.image);
      return isVideo ? (
        <video src={url} className="item-image" controls />
      ) : (
        <img src={url} alt={item.name} className="item-image" />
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
      <Card className="inventory-card">
        <Typography variant="h6" component="h2" className="inventory-title">
          Operational Inventory - Equipment
        </Typography>
        <TableContainer component={Paper} className="table-container">
          <Table aria-label="operational inventory table">
            <TableHead>
              <TableRow className="table-header">
                <TableCell>Equipment Name</TableCell>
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
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.category}</TableCell>
                  <TableCell>{renderMedia(row)}</TableCell>
                  <TableCell>{row.vendor}</TableCell>
                  <TableCell>
                    {row.purchaseDate?.format("DD/MM/YYYY")}
                  </TableCell>
                  <TableCell>
                    {row.warrantyExpiry?.format("DD/MM/YYYY")}
                  </TableCell>
                  <TableCell>
                    {row.maintenanceSchedule?.format("DD/MM/YYYY")}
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