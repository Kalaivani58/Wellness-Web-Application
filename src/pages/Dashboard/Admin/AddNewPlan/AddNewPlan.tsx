import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { apiPost, apiGet, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { useUserContext } from "../../../../context/UserContext";

import "./AddNewPlan.scss";

type AddNewPlanProps = {
  open: boolean;
  onClose: () => void;
  onCreate: () => void;
  planId?: number;
  branchId: number | null;
};

const AddNewPlan: React.FC<AddNewPlanProps> = ({
  open,
  onClose,
  planId,
  branchId,
  onCreate,
}) => {
  const { userRole } = useUserContext();

  const [formValues, setFormValues] = useState({
    planName: "",
    planDuration: "",
    actualAmount: "",
    standardDiscountPercentage: "",
    minDiscountPercent: "",
    maxDiscountPercent: "",
    standardAmount: "",
    lostLeadsSpecialDiscount: "",
  });

  const [errors, setErrors] = useState({
    planName: "",
    planDuration: "",
    actualAmount: "",
    standardDiscountPercentage: "",
    minDiscountPercent: "",
    maxDiscountPercent: "",
    lostLeadsSpecialDiscount: "",
  });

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

  const handleChange = (field: string, value: string) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  useEffect(() => {
    fetchPlanDetails();
  }, [planId]);

  const validateForm = () => {
    const newErrors: any = {};

    if (!formValues.planName) newErrors.planName = "Plan name is required.";
    if (!formValues.planDuration)
      newErrors.planDuration = "Plan duration is required.";
    if (!formValues.actualAmount)
      newErrors.actualAmount = "Actual amount is required.";

    if (userRole === "md") {
      if (!formValues.standardDiscountPercentage)
        newErrors.standardDiscountPercentage =
          "Standard discount percentage is required.";

      if (!formValues.minDiscountPercent)
        newErrors.minDiscountPercent = "Minimum discount percent is required.";

      if (!formValues.maxDiscountPercent)
        newErrors.maxDiscountPercent = "Maximum discount percent is required.";

      if (!formValues.lostLeadsSpecialDiscount)
        newErrors.lostLeadsSpecialDiscount =
          "Lost leads special discount is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (formValues.actualAmount && formValues.standardDiscountPercentage) {
      const actual = parseFloat(formValues.actualAmount) || 0;
      const discount = parseFloat(formValues.standardDiscountPercentage) || 0;
      const discountedAmount = actual - (actual * discount) / 100;
      setFormValues((prev) => ({
        ...prev,
        standardAmount: discountedAmount.toFixed(2),
      }));
    }
  }, [formValues.actualAmount, formValues.standardDiscountPercentage]);

  const handleAdd = () => {
    if (validateForm()) {
      if (planId) {
        updatePricingPlan();
      } else {
        handleCreatePlan();
      }
    }
  };

  const handleCreatePlan = () => {
    apiPost(API.CREATE_PRICING_PLAN, {
      planName: formValues.planName.trim(),
      planDuration: Number(formValues.planDuration),
      actualAmount: Number(formValues.actualAmount),
      ...(userRole === "md" && {
        standardDiscountPercentage: Number(
          formValues.standardDiscountPercentage
        ),
        standardAmount: Number(formValues.standardAmount),
        minDiscountPercentage: Number(formValues.minDiscountPercent),
        maxDiscountPercentage: Number(formValues.maxDiscountPercent),
        lostLeadsSpecialDiscount: Number(formValues.lostLeadsSpecialDiscount),
      }),
      branchId: branchId,
    })
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Plan created successfully!", "success");
          onClose();
          onCreate();
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while creating plan",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to create plan. Please try again.", "error");
      });
  };

  const updatePricingPlan = () => {
    const planDetails = {
      planName: formValues.planName.trim(),
      planDuration: Number(formValues.planDuration),
      actualAmount: Number(formValues.actualAmount),
      ...(userRole === "admin" && {
        standardDiscountPercentage: Number(
          formValues.standardDiscountPercentage
        ),
        standardAmount: Number(formValues.standardAmount),
        minDiscountPercentage: Number(formValues.minDiscountPercent),
        maxDiscountPercentage: Number(formValues.maxDiscountPercent),
        lostLeadsSpecialDiscount: Number(formValues.lostLeadsSpecialDiscount),
      }),
      branchId: branchId,
    };
    apiPut(`${API.UPDATE_PRICING_PLAN}/${planId}`, planDetails)
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Plan updated successfully!", "success");
          onClose();
          onCreate();
        } else {
          showAlert(data.status.message || "Failed to update plan.", "error");
        }
      })
      .catch(() => {
        showAlert("Something went wrong. Please try again.", "error");
      });
  };

  const fetchPlanDetails = () => {
    apiGet(`${API.GET_PRICING_PLAN_INFO}/${planId}`)
      .then((data) => {
        if (data.status.code === 1000) {
          const planDetails = data.data.offerPlan;
          setFormValues({
            planName: planDetails.planName,
            planDuration: planDetails.planDuration,
            actualAmount: planDetails.actualAmount,
            standardDiscountPercentage:
              planDetails.standardDiscountPercentage || "",
            minDiscountPercent: planDetails.minDiscountPercentage || "",
            maxDiscountPercent: planDetails.maxDiscountPercentage || "",
            standardAmount: planDetails.standardAmount || "",
            lostLeadsSpecialDiscount:
              planDetails.lostLeadsSpecialDiscount || "",
          });
        } else {
          showAlert(
            data.status.message || "Failed to fetch plan details.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Something went wrong. Please try again.", "error");
      });
  };

  return (
    <Box>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Dialog open={open} onClose={onClose}>
        <Box className="add-new-plan">
          <DialogTitle className="header">
            Add Plan Details
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent className="content">
            <TextField
              fullWidth
              label="Plan Name"
              value={formValues.planName}
              onChange={(e) => handleChange("planName", e.target.value)}
              error={Boolean(errors.planName)}
              helperText={errors.planName}
              required
            />

            <TextField
              fullWidth
              label="Plan Duration"
              value={formValues.planDuration}
              onChange={(e) => {
                const value = e.target.value;
                const onlyNumbersRegex = /^\d*$/;

                if (onlyNumbersRegex.test(value)) {
                  handleChange("planDuration", value);
                }
              }}
              error={Boolean(errors.planDuration)}
              helperText={errors.planDuration}
              slotProps={{
                input: {
                  endAdornment: (
                    <span style={{ marginRight: "0.25rem" }}>months</span>
                  ),
                },
              }}
              required
            />

            <TextField
              fullWidth
              label="Actual Amount"
              value={formValues.actualAmount}
              onChange={(e) => {
                const value = e.target.value;
                const amountRegex = /^\d*\.?\d{0,2}$/;

                if (amountRegex.test(value)) {
                  handleChange("actualAmount", value);
                }
              }}
              error={Boolean(errors.actualAmount)}
              helperText={errors.actualAmount}
              required
              slotProps={{
                input: {
                  startAdornment: (
                    <span style={{ marginRight: "0.25rem" }}>₹</span>
                  ),
                },
              }}
            />

            {userRole === "admin" && (
              <>
                <TextField
                  fullWidth
                  label="Standard Discount Percentage"
                  value={formValues.standardDiscountPercentage}
                  onChange={(e) => {
                    const value = e.target.value;
                    const onlyNumbersRegex = /^\d*$/;

                    if (onlyNumbersRegex.test(value)) {
                      handleChange("standardDiscountPercentage", value);
                    }
                  }}
                  error={Boolean(errors.standardDiscountPercentage)}
                  helperText={errors.standardDiscountPercentage}
                  required
                  slotProps={{
                    input: {
                      endAdornment: (
                        <span style={{ marginRight: "0.25rem" }}>%</span>
                      ),
                    },
                  }}
                />

                <TextField
                  fullWidth
                  label="Standard Amount"
                  value={formValues.standardAmount}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <span style={{ marginRight: "0.25rem" }}>₹</span>
                      ),
                      readOnly: true,
                    },
                  }}
                />

                <Typography>Discount Range</Typography>

                <Box className="discount-fields">
                  <TextField
                    label="Min Discount Percent"
                    value={formValues.minDiscountPercent}
                    onChange={(e) => {
                      const value = e.target.value;
                      const onlyNumbersRegex = /^\d*$/;

                      if (onlyNumbersRegex.test(value)) {
                        handleChange("minDiscountPercent", value);
                      }
                    }}
                    error={Boolean(errors.minDiscountPercent)}
                    helperText={errors.minDiscountPercent}
                    required
                    slotProps={{
                      input: {
                        endAdornment: (
                          <span style={{ marginRight: "0.25rem" }}>%</span>
                        ),
                      },
                    }}
                  />
                  <TextField
                    label="Max Discount Percent"
                    value={formValues.maxDiscountPercent}
                    onChange={(e) => {
                      const value = e.target.value;
                      const onlyNumbersRegex = /^\d*$/;

                      if (onlyNumbersRegex.test(value)) {
                        handleChange("maxDiscountPercent", value);
                      }
                    }}
                    error={Boolean(errors.maxDiscountPercent)}
                    helperText={errors.maxDiscountPercent}
                    required
                    slotProps={{
                      input: {
                        endAdornment: (
                          <span style={{ marginRight: "0.25rem" }}>%</span>
                        ),
                      },
                    }}
                  />
                </Box>
              </>
            )}
            {userRole === "admin" && (
              <>
                <TextField
                  fullWidth
                  label="Win-Back Special Discount Percentage"
                  value={formValues.lostLeadsSpecialDiscount}
                  onChange={(e) => {
                    const value = e.target.value;
                    const onlyNumbersRegex = /^\d*$/;

                    if (onlyNumbersRegex.test(value)) {
                      handleChange("lostLeadsSpecialDiscount", value);
                    }
                  }}
                  error={Boolean(errors.lostLeadsSpecialDiscount)}
                  helperText={errors.lostLeadsSpecialDiscount}
                  required
                  slotProps={{
                    input: {
                      endAdornment: (
                        <span style={{ marginRight: "0.25rem" }}>%</span>
                      ),
                    },
                  }}
                />
              </>
            )}
          </DialogContent>

          <DialogActions className="actions">
            <Button variant="outlined" className="cancel-btn" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleAdd}
              className="add-button"
            >
              {planId ? "Update" : "Add"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default AddNewPlan;
