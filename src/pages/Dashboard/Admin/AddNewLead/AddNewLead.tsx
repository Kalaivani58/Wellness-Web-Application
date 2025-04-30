import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  FormControlLabel,
  Checkbox,
  IconButton,
  Autocomplete,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./AddNewLead.scss";
import { apiGet, apiPost, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { convertDayjsToTimestamp } from "../../../../utils/TimeUtils";
import dayjs from "dayjs";

interface LeadFormData {
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  sameAsPhone: boolean;
  center: { id: number; name: string } | null;
  source: { id: number; name: string } | null;
  otherSource: string;
  followUp: number | null;
}

interface LeadSource {
  id: number;
  name: string;
}

interface Branch {
  branch_id: number;
  name: string;
}

interface AddNewLeadProps {
  open: boolean;
  onClose: () => void;
  leadId?: number;
  onCreate: () => void;
  funnelStageId : number | null;
}

const AddNewLead: React.FC<AddNewLeadProps> = ({
  open,
  onClose,
  leadId,
  onCreate,
  funnelStageId,
}) => {
  const [formData, setFormData] = useState<LeadFormData>({
    name: "",
    email: "",
    phone: "",
    whatsapp: "",
    sameAsPhone: false,
    center: null,
    source: null,
    otherSource: "",
    followUp: null,
  });
  const [isLeadDetailsLoading, setIsLeadDetailsLoading] = useState(false);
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

  const [errors, setErrors] = useState<Record<string, string>>({
    name: "",
    email: "",
    phone: "",
    whatsapp: "",
    center: "",
    source: "",
    otherSource: "",
  });

  const [leadSources, setLeadSources] = useState<LeadSource[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    fetchLeadSources();
    fetchBranches();
    if (leadId) {
      fetchLeadDetails(leadId);
    }
  }, []);

  const fetchLeadSources = () => {
    apiGet(API.GET_LEAD_SOURCES)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setLeadSources(response?.data?.lead_sources || []);
        } else {
          setLeadSources([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setLeadSources([]);
        showAlert(
          "Error occurred while fetching lead sources. Please try again.",
          "error"
        );
      });
  };

  const fetchBranches = (searchQuery: string = "") => {
    const url = `${API.GET_BRANCHES_LIST}?searchQuery=${encodeURIComponent(
      searchQuery
    )}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const branchesList = response?.data.branches;

          setBranches(branchesList);
        } else {
          setBranches([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setBranches([]);
        showAlert(
          "Error occurred while fetching branches. Please try again.",
          "error"
        );
      });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    let newErrors = { ...errors };

    if (name === "name") {
      newErrors.name = "";
    }

    if (name === "email") {
      newErrors.email = "";
    }

    if (name === "phone" || name === "whatsapp") {
      if (!/^\d*$/.test(value)) return;
      if (value.length > 10) {
        newErrors[name] = "Phone number cannot exceed 10 digits.";
      } else {
        newErrors[name] = "";
      }
    }

    setFormData({ ...formData, [name]: value });
    setErrors(newErrors);
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;

    if (checked && formData.phone === "") {
      setErrors({ ...errors, phone: "Please enter the mobile number first." });
      return;
    }

    setFormData({
      ...formData,
      sameAsPhone: checked,
      whatsapp: checked ? formData.phone : "",
    });
  };

  const handleCreateLead = () => {
    const leadData = {
      name: formData.name,
      email: formData.email,
      phoneNumber: formData.phone,
      whatsappNumber: formData.whatsapp,
      source: formData.source,
      branchId: formData.center?.id,
      followUp: Math.floor(convertDayjsToTimestamp(dayjs().add(1, "day"))),
      currentStageId : funnelStageId,
    };
    apiPost(API.CREATE_NEW_LEAD, leadData)
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Lead created successfully!", "success");
          onClose();
          onCreate();
        } else {
          showAlert(data.status.message || "Failed to create lead.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to create lead. Please try again.", "error");
      });
  };

  const fetchLeadDetails = (leadId: number) => {
    if (isLeadDetailsLoading) return;
    setIsLeadDetailsLoading(true);
    apiGet(`${API.GET_LEAD_DETAILS}/${leadId}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const leadDetails = response?.data?.lead;
          setFormData({
            name: leadDetails.name,
            email: leadDetails.email,
            phone: leadDetails.phoneNumber,
            whatsapp: leadDetails.whatsappNumber,
            sameAsPhone: leadDetails.phoneNumber === leadDetails.whatsappNumber,
            center: (() => {
              const branch = branches.find(
                (b) => b.branch_id === leadDetails.branchId
              );
              return branch
                ? { id: branch.branch_id, name: branch.name }
                : null;
            })(),
            source: (() => {
              const source = leadSources.find(
                (s) => s.id === leadDetails.source
              );
              return source ? { id: source.id, name: source.name } : null;
            })(),
            otherSource: "",
            followUp: leadDetails.followUp,
          });
        } else {
          showAlert(message, "error");
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while fetching lead sources. Please try again.",
          "error"
        );
      })
      .finally(() => {
        setIsLeadDetailsLoading(true);
      });
  };

  const handleUpdateLead = () => {
    const leadData = {
      name: formData.name,
      email: formData.email,
      phoneNumber: formData.phone,
      whatsappNumber: formData.whatsapp,
      source: formData.source?.id,
      branchId: formData.center?.id,
      followUp: formData.followUp,
    };
    apiPut(`${API.UPDATE_LEAD}/${leadId}`, leadData)
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Lead created successfully!", "success");
          onClose();
          onCreate();
        } else {
          showAlert(data.status.message || "Failed to create lead.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to create lead. Please try again.", "error");
      });
  };

  const handleSubmit = () => {
    let newErrors = { ...errors };

    if (!formData.name) newErrors.name = "Name is required.";
    if (!formData.email) newErrors.email = "Email is required.";
    if (!formData.phone) newErrors.phone = "Mobile number is required.";
    if (!formData.center) newErrors.center = "Center is required.";
    if (!formData.source) newErrors.source = "Source is required.";

    if (formData.source?.name === "Other") {
      if (!formData.otherSource) {
        newErrors.otherSource = "Source name is required.";
      }
    }

    setErrors(newErrors);

    if (Object.values(newErrors).some((error) => error)) return;

    console.log("Form Submitted: ", formData);

    if (leadId) {
      handleUpdateLead();
    } else {
      handleCreateLead();
    }
  };

  return (
    <div>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Dialog
        className="add-lead-popup"
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          Add New Customer
          <IconButton className="close-icon" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
            required
          />

          <TextField
            fullWidth
            label="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            required
          />

          <TextField
            fullWidth
            label="Phone Number"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            error={!!errors.phone}
            helperText={errors.phone}
            required
          />

          <TextField
            fullWidth
            label="WhatsApp Number"
            name="whatsapp"
            value={formData.whatsapp}
            onChange={handleChange}
            disabled={formData.sameAsPhone}
            error={!!errors.whatsapp}
            helperText={errors.whatsapp}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={formData.sameAsPhone}
                onChange={handleCheckboxChange}
                sx={{ transform: "scale(1)" }}
              />
            }
            label="Same as Mobile Number"
            sx={{
              "& .MuiTypography-root": { fontSize: "14px" },
            }}
          />

          {/* <Autocomplete
            fullWidth
            options={branches || []}
            getOptionLabel={(option) => option.name || ""}
            value={
              branches?.find(
                (branch) => branch.branch_id === formData.center
              ) || null
            }
            onChange={(event, newValue) =>
              setFormData({
                ...formData,
                center: newValue ? newValue.branch_id : null,
              })
            
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Center"
                error={!!errors.center}
                helperText={errors.center}
                required
              />
            )}
          />

          <TextField
            select
            fullWidth
            label="Source"
            name="source"
            value={formData.source}
            onChange={(e) =>
              setFormData({ ...formData, source: Number(e.target.value) })
            }
            error={!!errors.source}
            helperText={errors.source}
            required
          >
            {leadSources.map((option) => (
              <MenuItem key={option.id} value={option.id}>
                {" "}
                {option.name}
              </MenuItem>
            ))}
          </TextField> */}

          <Autocomplete
            fullWidth
            options={branches || []}
            getOptionLabel={(option) => option.name || ""}
            value={
              branches?.find(
                (branch) => branch.branch_id === formData.center?.id
              ) || null
            }
            onChange={(event, newValue) => {
              setFormData({
                ...formData,
                center: newValue
                  ? { id: newValue.branch_id, name: newValue.name }
                  : null,
              });
              setErrors({ ...errors, center: "" });
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Center"
                error={!!errors.center}
                helperText={errors.center}
                required
              />
            )}
          />

          <TextField
            select
            fullWidth
            label="Source"
            name="source"
            value={formData.source?.id || ""}
            onChange={(e) => {
              const selectedSource = leadSources.find(
                (source) => source.id === Number(e.target.value)
              );
              setFormData({
                ...formData,
                source: selectedSource
                  ? { id: selectedSource.id, name: selectedSource.name }
                  : null,
              });
              setErrors({ ...errors, source: "" });
            }}
            error={!!errors.source}
            helperText={errors.source}
            required
          >
            {leadSources.map((option) => (
              <MenuItem key={option.id} value={option.id}>
                {option.name}
              </MenuItem>
            ))}
          </TextField>

          {formData.source?.name === "Other" && (
            <TextField
              fullWidth
              label="Other Source"
              name="otherSource"
              value={formData.otherSource}
              onChange={handleChange}
              error={!!errors.otherSource}
              helperText={errors.otherSource}
              required
            />
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="add-btn"
            variant="contained"
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AddNewLead;
