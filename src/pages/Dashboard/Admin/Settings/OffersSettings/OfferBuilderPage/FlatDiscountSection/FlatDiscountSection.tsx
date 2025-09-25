import React, { useState, useEffect } from "react";
import {
  Box,
  Checkbox,
  Dialog,
  DialogContent,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Paper,
  TextField,
  Button,
} from "@mui/material";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import { apiGet } from "../../../../../../../services/ApiServices";
import * as API from "../../../../../../../constants/api";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import SendIcon from "@mui/icons-material/Send";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { Dayjs } from "dayjs";
import { convertDayjsToTimestamp } from "../../../../../../../utils/TimeUtils";

import "./FlatDiscountSection.scss";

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

interface FlatDiscountProps {
  branchId: number;
  serviceType?: string;
  handleCreateOfferRuleApi: (payload: OfferRulePayload) => void;
}

const FlatDiscountSection: React.FC<FlatDiscountProps> = ({
  branchId,
  serviceType,
  handleCreateOfferRuleApi,
}) => {
  const ptPlansMock = [
    {
      id: 1,
      name: "Transformation",
      duration: 30,
      actualAmount: 8000,
      priceSource: "",
      discountPercentage: 0,
    },
    {
      id: 2,
      name: "Fat Loss",
      duration: 30,
      actualAmount: 7000,
      priceSource: "",
      discountPercentage: 0,
    },
    {
      id: 3,
      name: "Muscle Building",
      duration: 30,
      actualAmount: 9000,
      priceSource: "",
      discountPercentage: 0,
    },
  ];

  const classPlansMock = [
    {
      id: 4,
      name: "Zumba",
      duration: 30,
      actualAmount: 3000,
      priceSource: "",
      discountPercentage: 0,
    },
    {
      id: 5,
      name: "Yoga",
      duration: 30,
      actualAmount: 4000,
      priceSource: "",
      discountPercentage: 0,
    },
    {
      id: 6,
      name: "CrossFit",
      duration: 30,
      actualAmount: 5000,
      priceSource: "",
      discountPercentage: 0,
    },
  ];
  const [showLifespanDialog, setShowLifespanDialog] = useState(false);
  const [planDetails, setPlanDetails] = useState<any[]>([]);
  const [loadingPlanDetails, setLoadingPlanDetails] = useState(false);
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [selectedPlans, setSelectedPlans] = useState<number[]>([]);
  const [priceSource, setPriceSource] = useState<Record<number, string>>({});
  const [discounts, setDiscounts] = useState<Record<number, number>>({});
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
            duration: plan.planDuration || 0,
            actualAmount: plan.actualAmount ?? 0,
            priceSource: "",
            discountPercentage: 0,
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
  const handleTogglePlan = (id: number) => {
    if (serviceType?.toLowerCase().trim() === "classes") {
      setSelectedPlans((prev) =>
        prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
      );
    }
  };

  const handlePriceSourceChange = (id: number, value: string) => {
    setPriceSource((prev) => ({ ...prev, [id]: value }));
    if (!discounts[id]) setDiscounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const handleDiscountChange = (id: number, delta: number) => {
    const source = priceSource[id];
    const current = discounts[id] || 0;
    let newDiscount = current + delta;
    if (source === "actual" && newDiscount < 0) newDiscount = 0;
    setDiscounts((prev) => ({ ...prev, [id]: newDiscount }));
  };

  const calculateFinalPrice = (plan: any): string => {
    if (priceSource[plan.id]?.toLowerCase() === "actual") {
      return (
        plan.actualAmount -
        ((discounts[plan.id] || 0) / 100) * plan.actualAmount
      ).toString();
    }
    return "-";
  };

  useEffect(() => {
    const type = serviceType?.toLowerCase().trim();
    if (branchId && type === "membership renewal") {
      fetchPlanDetails();
    } else if (type === "pt renewal" || type === "pt session") {
      setPlanDetails(ptPlansMock);
    } else if (type === "classes") {
      setPlanDetails(classPlansMock);
    } else {
      setPlanDetails([]);
    }
  }, [serviceType, branchId]);

  const handleSendFlatDiscountData = () => {
    const payload: OfferRulePayload = {
      pricingConfig: {
        plans:
          serviceType?.toLowerCase().trim() === "classes"
            ? planDetails.filter((plan) => selectedPlans.includes(plan.id))
            : planDetails,
      },
      flatDiscountConfig: {},
      walletPoints: 0,
      voucherIds: [],
      goodieIds: {},
      extensionConfig: {},
      offerLifespan: {
        startDate: startDate ? convertDayjsToTimestamp(startDate) : null,
        endDate: endDate ? convertDayjsToTimestamp(endDate) : null,
      },
    };

    handleCreateOfferRuleApi(payload);

    setStartDate(null);
    setEndDate(null);
    setShowLifespanDialog(false);
  };

  const showCheckbox = serviceType?.toLowerCase().trim() === "classes";

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="flat-discount-section">
        <TableContainer component={Paper} className="discount-table">
          <Table>
            <TableHead>
              <TableRow>
                {showCheckbox && <TableCell></TableCell>}
                <TableCell>Category</TableCell>
                <TableCell>Base Price</TableCell>
                <TableCell>Price Source</TableCell>
                <TableCell align="center">Discount</TableCell>
                <TableCell>Final Price</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {planDetails.map((plan) => (
                <TableRow key={plan.id}>
                  {showCheckbox && (
                    <TableCell>
                      <Checkbox
                        checked={selectedPlans.includes(plan.id)}
                        onChange={() => handleTogglePlan(plan.id)}
                      />
                    </TableCell>
                  )}
                  <TableCell>{plan.name}</TableCell>
                  <TableCell>{plan.actualAmount}</TableCell>
                  <TableCell>
                    <Select
                      size="small"
                      variant="standard"
                      displayEmpty
                      value={priceSource[plan.id] || ""}
                      onChange={(e) =>
                        handlePriceSourceChange(plan.id, e.target.value)
                      }
                      className="price-source-dropdown"
                    >
                      <MenuItem value="">Select</MenuItem>
                      <MenuItem value="actual">Actual</MenuItem>
                      <MenuItem value="previous">Previous</MenuItem>
                    </Select>
                  </TableCell>
                  <TableCell align="center">
                    <Box className="quantity-box">
                      <IconButton
                        size="small"
                        onClick={() => handleDiscountChange(plan.id, -1)}
                        disabled={!priceSource[plan.id]}
                      >
                        <RemoveIcon />
                      </IconButton>
                      <Typography className="quantity-value">
                        {discounts[plan.id] || 0}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleDiscountChange(plan.id, 1)}
                        disabled={!priceSource[plan.id]}
                      >
                        <AddIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>{calculateFinalPrice(plan)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box className="flat-next-btn-container">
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
              onClick={handleSendFlatDiscountData}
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

export default FlatDiscountSection;
