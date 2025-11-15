import React, { useState, useEffect, useCallback } from "react";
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
  SelectChangeEvent,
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

import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./OperationalManagement.scss";

import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
} from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import { useDebounce } from "use-debounce";

const mockGymImages = [
  "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=870&auto.format&fit=crop",
  "https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=869&auto.format&fit=crop",
  "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=870&auto.format&fit=crop",
  "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=775&auto.format&fit=crop",
  "https://images.unsplash.com/photo-1517836357463-d2Sdfeac3438?q=80&w=870&auto.format&fit=crop",
];

interface ProductData {
  sNo: number;
  item: string;
  basePrice: string;
  finalPrice: string;
  image: string | null;
  warrantySupport: boolean;
  warrantyPeriod: string;
}

interface EquipmentVendorData {
  id: number;
  vendorName: string;
  contactPerson: string;
  contactInfo: string;
  mailId: string;

  products: ProductData[];
  warrantySupport: boolean;
  status: boolean;
  address: string;
  vendorSource: string;
  latestPriceUpdate: string;
  image: string;
}

let MOCK_VENDOR_DATA: EquipmentVendorData[] = [
  {
    id: 1,
    vendorName: "FitEquip Solutions",
    contactPerson: "Alex Johnson",
    contactInfo: "9876543210",
    mailId: "alex.j@fitequip.com",

    products: [
      {
        sNo: 1,
        item: "Treadmills",
        basePrice: "50000",
        finalPrice: "45000",
        image: mockGymImages[1],
        warrantySupport: true,
        warrantyPeriod: "2 years",
      },
      {
        sNo: 2,
        item: "Dumbbells",
        basePrice: "2500",
        finalPrice: "2200",
        image: mockGymImages[0],
        warrantySupport: true,
        warrantyPeriod: "1 year",
      },
    ],
    warrantySupport: true,
    status: true,
    address: "123 Fitness Ave, Gymtown, ST 12345",
    vendorSource: "Google",
    latestPriceUpdate: "10/10/2025",
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=870&auto.format&fit=crop",
  },
  {
    id: 2,
    vendorName: "Cardio Kings",
    contactPerson: "Maria Garcia",
    contactInfo: "8765432109",
    mailId: "maria.g@cardiokings.com",

    products: [
      {
        sNo: 1,
        item: "Ellipticals",
        basePrice: "30000",
        finalPrice: "28000",
        image: mockGymImages[2],
        warrantySupport: false,
        warrantyPeriod: "",
      },
      {
        sNo: 2,
        item: "Stationary Bikes",
        basePrice: "20000",
        finalPrice: "19000",
        image: mockGymImages[3],
        warrantySupport: true,
        warrantyPeriod: "1 year",
      },
    ],
    warrantySupport: false,
    status: true,
    address: "456 Cardio Rd, Workout City, ST 67890",
    vendorSource: "Referral",
    latestPriceUpdate: "05/09/2025",
    image:
      "https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=869&auto.format&fit=crop",
  },
  {
    id: 3,
    vendorName: "Strength Inc.",
    contactPerson: "David Lee",
    contactInfo: "7654321098",
    mailId: "david.l@strength.com",

    products: [],
    warrantySupport: true,
    status: false,
    address: "789 Power Ln, Muscle Beach, ST 54321",
    vendorSource: "Google",
    latestPriceUpdate: "15/09/2025",
    image:
      "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=870&auto.format&fit=crop",
  },
];

const initialEquipmentVendorState: Omit<EquipmentVendorData, "id"> = {
  vendorName: "",
  contactPerson: "",
  contactInfo: "",
  mailId: "",

  products: [],
  warrantySupport: true,
  status: true,
  address: "",
  vendorSource: "",
  latestPriceUpdate: "",
  image: "",
};

interface OperationalManagementProps {
  branchId: number | null;
}

const AddEquipmentVendorModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (vendor: EquipmentVendorData) => void;
  vendorToEdit: EquipmentVendorData | null;
  onOpenProducts: (
    isEditable: boolean,
    products: ProductData[],
    onSave: (newProducts: ProductData[]) => void
  ) => void;
  onOpenVerification: () => void;
}> = ({
  open,
  onClose,
  onSave,
  vendorToEdit,
  onOpenProducts,
  onOpenVerification,
}) => {
    const [formData, setFormData] = useState<
      Omit<EquipmentVendorData, "id"> | EquipmentVendorData
    >(initialEquipmentVendorState);

    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});


    useEffect(() => {
      if (vendorToEdit) {
        setFormData(vendorToEdit);

        setImagePreview(vendorToEdit.image || null);
      } else {
        setFormData(initialEquipmentVendorState);

        setImagePreview(null);
      }
      setErrors({});
    }, [vendorToEdit, open]);

    const validate = (): boolean => {
      const tempErrors: { [key: string]: string } = {};
      if (!formData.vendorName.trim())
        tempErrors.vendorName = "Vendor name is required.";
      if (!formData.contactPerson.trim())
        tempErrors.contactPerson = "Contact person is required.";
      if (!/^\d{10}$/.test(formData.contactInfo)) {
        tempErrors.contactInfo = "Contact number must be exactly 10 digits.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.mailId)) {
        tempErrors.mailId = "Email format required.";
      }
      if (!formData.address.trim())
        tempErrors.address = "Address is required.";
      if (!formData.vendorSource.trim())
        tempErrors.vendorSource = "Vendor source is required.";
      if (!formData.latestPriceUpdate.trim())
        tempErrors.latestPriceUpdate = "Date is required.";
      if (!formData.image) tempErrors.image = "Image is required.";

      if (formData.products.length === 0) {
        tempErrors.suppliedEquipments = "At least one product is required.";
      }

      setErrors(tempErrors);
      return Object.keys(tempErrors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));

      if (errors[name]) {
        setErrors((prevErrors) => {
          const newErrors = { ...prevErrors };
          delete newErrors[name];
          return newErrors;
        });
      }
    };

    const handleSelectChange = (e: SelectChangeEvent) => {
      const { name, value } = e.target;
      if (name) {
        setFormData((prev) => ({ ...prev, [name]: value === "yes" }));
      }
    };

    const handleProductsSave = (newProducts: ProductData[]) => {

      const firstProductImage = newProducts[0]?.image;

      setFormData((prev) => ({
        ...prev,
        products: newProducts,


        image: firstProductImage || prev.image,
      }));



      if (firstProductImage) {
        setImagePreview(firstProductImage);
      }

      if (newProducts.length > 0 && (errors.suppliedEquipments || errors.image)) {
        setErrors((prevErrors) => {
          const newErrors = { ...prevErrors };
          if (newProducts.length > 0) {
            delete newErrors.suppliedEquipments;
          }
          if (firstProductImage) {
            delete newErrors.image;
          }
          return newErrors;
        });
      }
    };

    const handleStatusChange = (
      e: React.ChangeEvent<HTMLInputElement>,
      checked: boolean
    ) => {
      const { name } = e.target;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    };

    const handleSave = () => {
      if (validate()) {


        const finalVendor: EquipmentVendorData = {
          ...initialEquipmentVendorState,
          ...formData,
          id: (formData as EquipmentVendorData).id || Date.now(),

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
          <Box className="modal-container">
            <Card className="modal-card">
              <Box className="modal-header">
                <Typography variant="h6" className="modal-title">
                  {isEditMode ? "Edit Equipment Vendor" : "Add Equipment Vendor"}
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

                            <TableCell>Warranty Support</TableCell>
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
                                sx={{ minWidth: "200px" }}
                              />
                            </TableCell>
                            <TableCell>

                              <TextField
                                size="small"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                sx={{ minWidth: "250px" }}
                                error={!!errors.address}
                                helperText={errors.address}
                                multiline
                                rows={3}
                              />

                            </TableCell>
                            <TableCell>
                              <Button
                                variant="outlined"
                                startIcon={
                                  isEditMode ? <VisibilityIcon /> : <AddIcon />
                                }
                                onClick={() =>
                                  onOpenProducts(
                                    true,
                                    formData.products,
                                    handleProductsSave
                                  )
                                }
                                sx={{ textTransform: "none" }}
                                color={
                                  errors.suppliedEquipments ? "error" : "primary"
                                }
                              >
                                {isEditMode ? "View" : "Add"}
                              </Button>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="outlined"
                                startIcon={
                                  isEditMode ? <VisibilityIcon /> : <AddIcon />
                                }
                                onClick={onOpenVerification}
                                sx={{ textTransform: "none" }}
                              >
                                {isEditMode ? "View" : "Add"}
                              </Button>
                            </TableCell>
                            <TableCell>
                              <TextField
                                size="small"
                                name="vendorSource"
                                value={formData.vendorSource}
                                onChange={handleChange}
                                error={!!errors.vendorSource}
                                helperText={errors.vendorSource}
                              />
                            </TableCell>
                            <TableCell>
                              <TextField
                                size="small"
                                name="latestPriceUpdate"
                                value={formData.latestPriceUpdate}
                                onChange={handleChange}
                                error={!!errors.latestPriceUpdate}
                                helperText={errors.latestPriceUpdate}
                              />
                            </TableCell>

                            <TableCell>
                              <FormControl size="small" fullWidth>
                                <Select
                                  value={
                                    formData.warrantySupport ? "yes" : "no"
                                  }
                                  onChange={handleSelectChange}
                                  name="warrantySupport"
                                >
                                  <MenuItem value="yes">Yes</MenuItem>
                                  <MenuItem value="no">No</MenuItem>
                                </Select>
                              </FormControl>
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
                                color={errors.image ? "error" : "primary"}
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

                                        if (errors.image) {
                                          setErrors((prevErrors) => {
                                            const newErrors = { ...prevErrors };
                                            delete newErrors.image;
                                            return newErrors;
                                          });
                                        }
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                              </Button>
                              {errors.image && (
                                <Typography
                                  variant="caption"
                                  color="error"
                                  sx={{ display: "block", maxWidth: "100px" }}
                                >
                                  {errors.image}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Switch
                                checked={formData.status}
                                onChange={(e, checked) =>
                                  handleStatusChange(e, checked)
                                }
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

interface MasterProduct {
  id: number;
  name: string;
}

const ViewProductsModal: React.FC<{
  open: boolean;
  onClose: () => void;
  isEditMode: boolean;
  products: ProductData[];
  onSave: (updatedProducts: ProductData[]) => void;
  masterProducts: MasterProduct[]; 
}> = ({
  open,
  onClose,
  isEditMode,
  products: initialProducts,
  onSave,
  masterProducts, 
}) => {
  const [products, setProducts] = useState<ProductData[]>([]);

  useEffect(() => {
    if (open) {
      setProducts(
        initialProducts ? initialProducts.map((p) => ({ ...p })) : []
      );
    }
  }, [open, initialProducts]);

  const handleProductChange = (
    index: number,
    field: keyof Omit<ProductData, "sNo">,
    value: string | boolean
  ) => {
    const updatedProducts = [...products];
    updatedProducts[index] = { ...updatedProducts[index], [field]: value };
    setProducts(updatedProducts);
  };

  const handleImageUpload = (index: number, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const resultUrl = reader.result as string;
      const updatedProducts = [...products];
      updatedProducts[index] = { ...updatedProducts[index], image: resultUrl };
      setProducts(updatedProducts);
    };
    reader.readAsDataURL(file);
  };

  const handleAddRow = () => {
    setProducts([
      ...products,
      {
        sNo: products.reduce((max, p) => (p.sNo > max ? p.sNo : max), 0) + 1,
        item: "",
        basePrice: "",
        finalPrice: "",
        image: null,
        warrantySupport: true,
        warrantyPeriod: "",
      },
    ]);
  };

  const handleDeleteRow = (indexToDelete: number) => {
    setProducts((prevProducts) =>
      prevProducts.filter((_, index) => index !== indexToDelete)
    );
  };

  const handleSave = () => {
    onSave(products);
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
                {isEditMode ? "Manage Products" : " Products"}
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
                      <TableCell>Supplied Equipment</TableCell>
                      <TableCell>Base Price</TableCell>
                      <TableCell>Final Price</TableCell>
                      <TableCell>Image</TableCell>
                      <TableCell>Warranty Support</TableCell>
                      <TableCell>Warranty Period</TableCell>
                      {isEditMode && <TableCell>Actions</TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((product, index) => (
                      <TableRow key={index}>
                        <TableCell>{product.sNo}</TableCell>
                        <TableCell>
                      
                          {isEditMode ? (
                            <FormControl fullWidth size="small">
                              <Select
                                value={product.item}
                                onChange={(e) =>
                                  handleProductChange(
                                    index,
                                    "item",
                                    e.target.value as string
                                  )
                                }
                                disabled={!isEditMode}
                              >
                                {masterProducts.map((masterItem) => (
                                  <MenuItem
                                    key={masterItem.id}
                                    value={masterItem.name}
                                  >
                                    {masterItem.name}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          ) : (
                            <TextField
                              value={product.item}
                              size="small"
                              InputProps={{
                                readOnly: true,
                              }}
                            />
                          )}
                      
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
                          {product.image && (
                            <img
                              src={product.image}
                              alt="Product"
                              style={{
                                width: "50px",
                                height: "50px",
                                objectFit: "cover",
                                marginRight: "8px",
                              }}
                            />
                          )}
                          <Button
                            variant="outlined"
                            component="label"
                            size="small"
                            className="product-modal-upload-btn"
                            disabled={!isEditMode}
                          >
                            Upload
                            <input
                              type="file"
                              hidden
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handleImageUpload(index, e.target.files[0]);
                                }
                              }}
                            />
                          </Button>
                        </TableCell>
                        <TableCell>
                          <FormControl
                            size="small"
                            fullWidth
                            disabled={!isEditMode}
                          >
                            <Select
                              value={product.warrantySupport ? "yes" : "no"}
                              onChange={(e) =>
                                handleProductChange(
                                  index,
                                  "warrantySupport",
                                  e.target.value === "yes"
                                )
                              }
                              displayEmpty
                            >
                              <MenuItem value="yes">Yes</MenuItem>
                              <MenuItem value="no">No</MenuItem>
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell>
                          <TextField
                            value={product.warrantyPeriod}
                            onChange={(e) =>
                              handleProductChange(
                                index,
                                "warrantyPeriod",
                                e.target.value
                              )
                            }
                            size="small"
                            InputProps={{
                              readOnly: !isEditMode,
                            }}
                          />
                        </TableCell>
                        {isEditMode && (
                          <TableCell>
                            <IconButton
                              onClick={() => handleDeleteRow(index)}
                              size="small"
                            >
                              <Delete />
                            </IconButton>
                          </TableCell>
                        )}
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

const OperationalManagement: React.FC<OperationalManagementProps> = ({
  branchId,
}) => {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] =
    useState<EquipmentVendorData | null>(null);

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

  const [productsForModal, setProductsForModal] = useState<ProductData[]>([]);
  const [productSaveHandler, setProductSaveHandler] = useState<
    (products: ProductData[]) => void
  >(() => () => { });

  const [equipmentVendors, setEquipmentVendors] = useState<
    EquipmentVendorData[]
  >(MOCK_VENDOR_DATA);


  const [masterProducts, setMasterProducts] = useState<MasterProduct[]>([
    { id: 1, name: "Treadmills" },
    { id: 2, name: "Dumbbells" },
    { id: 3, name: "Ellipticals" },
    { id: 4, name: "Stationary Bikes" },
    { id: 5, name: "Weight Bench" },
    { id: 6, name: "Rowing Machine" },
  ]);
 

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const fetchVendorItems = useCallback(() => {
    if (branchId === null) return;

    const filteredVendors = MOCK_VENDOR_DATA.filter(
      (vendor) =>
        vendor.vendorName
          .toLowerCase()
          .includes(debouncedSearchQuery.toLowerCase()) ||
        vendor.contactPerson
          .toLowerCase()
          .includes(debouncedSearchQuery.toLowerCase()) ||
        vendor.mailId
          .toLowerCase()
          .includes(debouncedSearchQuery.toLowerCase())
    );
    setEquipmentVendors(filteredVendors);

    /*
    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    params.append("search", debouncedSearchQuery);
    params.append("limit", "10");
    apiGet(`${API.GET_VENDOR_ITEMS_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data.vendors)) {
          const augmentedVendors = res.data.vendors.map(
            (vendor: any, index: number) => ({
              ...vendor,
              address:
                "No. 46 MG Road, Indronagar, Bengaluru - 560038, Karnataka",
              vendorSource: index % 2 === 0 ? "Google" : "Other",
              latestPriceUpdate: "15/09/2025",
              image: mockGymImages[index % mockGymImages.length],
              suppliedEquipments: vendor.suppliedItems || ["Treadmill"],
              warrantySupport: index % 2 === 0,
            })
          );
          setEquipmentVendors(augmentedVendors);
        } else {
          setEquipmentVendors([]);
        }
      })
      .catch(() => {
        setEquipmentVendors([]);
        showAlert("Error occurred while fetching vendor items.", "error");
      });
    */
  }, [branchId, debouncedSearchQuery]);

  useEffect(() => {
    fetchVendorItems();
  }, [fetchVendorItems]);

  const handleOpenModal = (vendor: EquipmentVendorData | null = null) => {
    setEditingVendor(vendor);
    setIsModalOpen(true);
  };

  const handleOpenProductsModal = (
    isEditable: boolean,
    products: ProductData[],
    onSave: (newProducts: ProductData[]) => void = () => { }
  ) => {
    setIsProductModalInEditMode(isEditable);
    setProductsForModal(products);
    setProductSaveHandler(() => onSave);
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

  const handleCreateVendorItem = (vendorData: EquipmentVendorData) => {
    const payload = { ...vendorData, branchId };

    const newVendor = { ...payload, id: Date.now() };
    MOCK_VENDOR_DATA.push(newVendor);
    showAlert("Vendor created successfully ", "success");

    /*
    // Replace with actual API endpoint for operational vendors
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
    */
  };

  const handleUpdateVendorItem = (vendorData: EquipmentVendorData) => {
    const { id } = vendorData;

    const index = MOCK_VENDOR_DATA.findIndex((v) => v.id === id);
    if (index !== -1) {
      MOCK_VENDOR_DATA[index] = { ...vendorData };
    }
    showAlert("Vendor updated successfully ", "success");

    /*
    // Replace with actual API endpoint for operational vendors
    apiPut(`${API.UPDATE_VENDOR_ITEM_API}/${id}`, updatedData)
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
    */
  };

  const handleSaveVendor = (vendorToSave: EquipmentVendorData) => {
    if (editingVendor) {
      handleUpdateVendorItem(vendorToSave);
    } else {
      handleCreateVendorItem(vendorToSave);
    }
    handleCloseModal();
    fetchVendorItems();
  };


  const createVendor = (vendorData: Omit<EquipmentVendorData, "id">) => {
    const payload = {
      ...vendorData,
      branchId,
    };
    apiPost(API.CREATE_VENDOR_API, payload)
      .then((res) => {
        if (res?.status?.code === 1000) {
          showAlert("Vendor created successfully", "success");
          fetchVendorItems(); 
        } else {
          showAlert(
            res?.status?.message || "Failed to create vendor.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while creating vendor.", "error");
      });
  };

  const updateVendor = (vendorData: EquipmentVendorData) => {
    const { id, ...updatedData } = vendorData;
    apiPut(API.updateVendorApi(id), updatedData)
      .then((res) => {
        if (res?.status?.code === 1000) {
          showAlert("Vendor updated successfully", "success");
          fetchVendorItems(); 
        } else {
          showAlert(
            res?.status?.message || "Failed to update vendor.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while updating vendor.", "error");
      });
  };

  const fetchVendorList = () => {
    if (branchId === null) return;
    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    params.append("search", debouncedSearchQuery);

    apiGet(`${API.GET_VENDOR_LIST_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          console.log("Fetched vendor list:", res.data);
     
        } else {
          showAlert(
            res?.status?.message || "Failed to fetch vendor list.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while fetching vendor list.", "error");
      });
  };

  const createVendorProduct = (vendorId: number, productData: ProductData) => {
    apiPost(API.createVendorProductApi(vendorId), productData)
      .then((res) => {
        if (res?.status?.code === 1000) {
          showAlert("Product added to vendor successfully", "success");
   
        } else {
          showAlert(res?.status?.message || "Failed to add product.", "error");
        }
      })
      .catch(() => {
        showAlert("Error occurred while adding product.", "error");
      });
  };

  const updateVendorProduct = (
    productId: number,
    productData: ProductData
  ) => {
    apiPut(API.updateVendorProductApi(productId), productData)
      .then((res) => {
        if (res?.status?.code === 1000) {
          showAlert("Product updated successfully", "success");
      
        } else {
          showAlert(
            res?.status?.message || "Failed to update product.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while updating product.", "error");
      });
  };

  const fetchVendorProducts = (vendorId: number) => {
    apiGet(`${API.GET_VENDOR_PRODUCTS_API}?vendorId=${vendorId}`) 
      .then((res) => {
        if (res?.status?.code === 1000) {
          console.log("Fetched vendor products:", res.data);
        
        } else {
          showAlert(
            res?.status?.message || "Failed to fetch products.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while fetching products.", "error");
      });
  };

  const fetchProductMaster = (entityId: number) => {
    apiGet(API.getProductMasterApi(entityId))
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          console.log("Fetched product master list:", res.data);
    
          setMasterProducts(res.data);
        } else {
          showAlert(
            res?.status?.message || "Failed to fetch product master.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Error occurred while fetching product master.", "error");
      });
  };



  // const handleDeleteVendor = (id: number) => { // Removed as requested
  //   setVendorIdToDelete(id);
  //   setDeleteModalOpen(true);
  // };

  // const confirmDelete = () => { // Removed as requested
  //   if (vendorIdToDelete !== null) {
  //     const index = MOCK_VENDOR_DATA.findIndex(
  //       (v) => v.id === vendorIdToDelete
  //     );
  //     if (index !== -1) {
  //       MOCK_VENDOR_DATA.splice(index, 1);
  //     }
  //     showAlert("Vendor deleted successfully ", "success");

  //     /*
  //     // Replace with actual API endpoint for operational vendors
  //     apiDelete(`${API.DELETE_VENDOR_ITEM_API}/${vendorIdToDelete}`)
  //       .then((res) => {
  //         if (res?.status?.code === 1000) {
  //           fetchVendorItems();
  //           showAlert("Vendor deleted successfully.", "success");
  //         } else {
  //           showAlert(
  //             res?.status?.message || "Failed to delete vendor item.",
  //             "error"
  //           );
  //         }
  //       })
  //       .catch(() => {
  //         showAlert(
  //           "Error occurred while deleting vendor item. Please try again later.",
  //           "error"
  //         );
  //       });
  //     */
  //     setDeleteModalOpen(false);
  //     setVendorIdToDelete(null);
  //     fetchVendorItems();
  //   }
  // };


  // --- API Call Commented Out to preserve mock data ---
  // useEffect(() => {
  //   // Fetch master products list on component mount
  //   // Using a placeholder '1' for entityId.
  //   // You should replace '1' with a dynamic value.
  //   fetchProductMaster(1);
  // }, []); // Empty dependency array means this runs once on mount
  // ---

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="operational-card">
        <CardContent className="operational-card-content">
          <Box>
            <Typography variant="h6" className="operational-title">
              Vendor Management - Equipment
            </Typography>
            <Box className="operational-header">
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
          <Box className="operational-table-container">
            <Table className="operational-table" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Vendor Name</TableCell>
                  <TableCell>Contact Person</TableCell>
                  <TableCell>Contact Info</TableCell>
                  <TableCell>Mail ID</TableCell>
                  <TableCell>Address</TableCell>
                  <TableCell> Products</TableCell>
                  <TableCell>Verification</TableCell>
                  <TableCell>Vendor Source</TableCell>

                  <TableCell>Status</TableCell>
                  <TableCell>Latest Price Update</TableCell>
                  <TableCell>Image</TableCell>
                  <TableCell>Call</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {equipmentVendors.map((vendor, index) => (
                  <TableRow key={vendor.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{vendor.vendorName}</TableCell>
                    <TableCell>{vendor.contactPerson}</TableCell>
                    <TableCell>{vendor.contactInfo}</TableCell>
                    <TableCell>
                      <Link
                        href={`mailto:${vendor.mailId}`}
                        underline="hover"
                        className="operational-email"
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
                          handleOpenProductsModal(
                            false,
                            vendor.products,
                            () => { }
                          );
                        }}
                        className="view-link"
                      >
                        <VisibilityIcon fontSize="small" />

                      </Link>
                    </TableCell>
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
                        <VisibilityIcon fontSize="small" />

                      </Link>
                    </TableCell>
                    <TableCell>{vendor.vendorSource}</TableCell>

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
          <Box className="operational-footer">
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
      <AddEquipmentVendorModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveVendor}
        vendorToEdit={editingVendor}
        onOpenProducts={(isEditable, products, onSave) =>
          handleOpenProductsModal(isEditable, products, onSave)
        }
        onOpenVerification={() => handleOpenVerificationModal(true)}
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
        products={productsForModal}
        onSave={productSaveHandler}
        masterProducts={masterProducts} 
      />
    </>
  );
};

export default OperationalManagement;