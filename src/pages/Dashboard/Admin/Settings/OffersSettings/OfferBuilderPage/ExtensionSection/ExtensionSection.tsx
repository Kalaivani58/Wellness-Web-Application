import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Select,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  MenuItem,
  TextField,
  Paper,
  Dialog,
  DialogContent,
  Button,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import SendIcon from "@mui/icons-material/Send";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { Dayjs } from "dayjs";
import { convertDayjsToTimestamp } from "../../../../../../../utils/TimeUtils";
import { apiGet } from "../../../../../../../services/ApiServices";
import * as API from "../../../../../../../constants/api";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";
import "./ExtensionSection.scss";

interface OfferRulePayload {
  pricingConfig: Record<string, any>;
  flatDiscountConfig: Record<string, any>;
  walletPoints: number;
  voucherIds: number[];
  goodieIds: Record<string, any>;
  extensionConfig: Record<string, any>;
  offerLifespan: {
    startDate: number | null;
    endDate: number | null;
  };
}

interface ExtensionSectionProps {
  branchId: number;
  handleCreateOfferRuleApi: (payload: OfferRulePayload) => void;
}

const ExtensionSection: React.FC<ExtensionSectionProps> = ({
  branchId,
  handleCreateOfferRuleApi,
}) => {
  const [showLifespanDialog, setShowLifespanDialog] = useState(false);
  const [planDetails, setPlanDetails] = useState<any[]>([]);
  const [loadingPlanDetails, setLoadingPlanDetails] = useState(false);
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);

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

  const fetchPlanDetails = () => {
    if (loadingPlanDetails) return;

    setLoadingPlanDetails(true);

    const url = `${API.GET_PRICING_PLANS}?branchId=${branchId}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message || "Unknown error";

        if (statusCode === 1000) {
          const plans = response?.data?.offerPlans || [];
          const transformedPlans = plans.map((plan: any) => ({
            id: plan.id,
            name: plan.planName || "-",
            planDuration: plan.planDuration,
            extensionDuration: 0,
          }));

          setPlanDetails(transformedPlans);
        } else {
          setPlanDetails([]);
          showAlert(message || "Failed to fetch plan details.", "error");
        }
      })
      .catch(() => {
        setPlanDetails([]);
        showAlert(
          "Error occurred while fetching plan details. Please try again later.",
          "error"
        );
      })
      .finally(() => {
        setLoadingPlanDetails(false);
      });
  };

  const handleSendExtensionData = () => {
    const payload: OfferRulePayload = {
      pricingConfig: {},
      flatDiscountConfig: {},
      walletPoints: 0,
      voucherIds: [],
      goodieIds: {},
      extensionConfig: Object.fromEntries(
        planDetails.map((plan) => [
          plan.id,
          {
            name: plan.name,
            planDuration: plan.planDuration,
            extensionDuration: plan.extensionDuration,
          },
        ])
      ),
      offerLifespan: {
        startDate: startDate ? convertDayjsToTimestamp(startDate) : null,
        endDate: endDate ? convertDayjsToTimestamp(endDate) : null,
      },
    };

    handleCreateOfferRuleApi(payload);

    setShowLifespanDialog(false);
    setStartDate(null);
    setEndDate(null);
  };

  const handleExtensionChange = (id: number, delta: number) => {
    setPlanDetails((prev) =>
      prev.map((plan) =>
        plan.id === id
          ? {
              ...plan,
              extensionDuration: Math.max(0, plan.extensionDuration + delta),
            }
          : plan
      )
    );
  };

  useEffect(() => {
    fetchPlanDetails();
  }, []);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      {/* <Paper elevation={2} className="extension-card">
        <Box className="section-block">
          <Typography className="section-title">Plan Basics</Typography>

          <Box className="field-row">
            <Typography className="field-label">Plan Name</Typography>
            <TextField
              size="small"
              variant="outlined"
              value="6 Months"
              InputProps={{ readOnly: true }}
              className="compact-input"
            />
          </Box>

          <Box className="field-row">
            <Typography className="field-label">Extension Duration</Typography>
            <Select
              size="small"
              value={extensionDuration}
              onChange={(e) => setExtensionDuration(Number(e.target.value))}
              className="compact-input"
            >
              <MenuItem value={1}>1 month</MenuItem>
              <MenuItem value={2}>2 months</MenuItem>
              <MenuItem value={3}>3 months</MenuItem>
            </Select>
          </Box>
        </Box>

        <Box className="extension-next-btn">
          <Button
            className="next-button"
            onClick={() => setShowLifespanDialog(true)}
          >
            Next →
          </Button>
        </Box>
      </Paper> */}
      <Box className="extension-section">
        <TableContainer component={Paper} className="extension-table-container">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Plan Name</TableCell>
                <TableCell>Plan Duration (Months)</TableCell>
                <TableCell align="center">Extension (Months)</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {planDetails.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell>{plan.name}</TableCell>
                  <TableCell>{plan.planDuration}</TableCell>
                  <TableCell align="center">
                    <Box className="quantity-box">
                      <IconButton
                        size="small"
                        onClick={() => handleExtensionChange(plan.id, -1)}
                      >
                        <RemoveIcon />
                      </IconButton>
                      <Typography className="quantity-value">
                        {plan.extensionDuration}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleExtensionChange(plan.id, 1)}
                      >
                        <AddIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box className="extension-next-btn-container">
          <Button
            className="next-button"
            onClick={() => setShowLifespanDialog(true)}
          >
            Next →
          </Button>
        </Box>
      </Box>

      <Dialog
        open={showLifespanDialog}
        onClose={() => {
          setShowLifespanDialog(false);
          setStartDate(null);
          setEndDate(null);
        }}
        fullWidth
        maxWidth="xs"
        className="offer-lifespan-dialog"
      >
        <Box className="offer-lifespan-card">
          <Box className="card-header">
            <Typography className="card-title">Offer Life Span</Typography>
            <IconButton
              className="close-icon"
              onClick={() => {
                setShowLifespanDialog(false);
                setStartDate(null);
                setEndDate(null);
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          <DialogContent className="card-content">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Box className="date-row">
                <Typography className="date-label">Start Date</Typography>
                <DateTimePicker
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  inputFormat="DD/MM/YYYY hh:mm A"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Set Date/Time"
                      size="small"
                      variant="outlined"
                      fullWidth
                      inputProps={{
                        ...params.inputProps,
                        placeholder: "Set Date/Time",
                      }}
                    />
                  )}
                />
              </Box>

              <Box className="date-row">
                <Typography className="date-label">End Date</Typography>
                <DateTimePicker
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  inputFormat="DD/MM/YYYY hh:mm A"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Set Date/Time"
                      size="small"
                      variant="outlined"
                      fullWidth
                      inputProps={{
                        ...params.inputProps,
                        placeholder: "Set Date/Time",
                      }}
                    />
                  )}
                />
              </Box>
            </LocalizationProvider>
          </DialogContent>

          <Box className="send-button-container">
            <Button
              variant="contained"
              className="send-button"
              endIcon={<SendIcon />}
              onClick={handleSendExtensionData}
              disabled={!startDate || !endDate}
            >
              Send
            </Button>
          </Box>
        </Box>
      </Dialog>
    </>
  );
};

export default ExtensionSection;
