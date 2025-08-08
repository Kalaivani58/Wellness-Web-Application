import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  Slider,
  Checkbox,
  FormControlLabel,
} from "@mui/material";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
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
import "./PlanPricing.scss";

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

interface PlanPricingProps {
  branchId: number;
  handleCreateOfferRuleApi: (payload: OfferRulePayload) => void;
}

const PlanPricing: React.FC<PlanPricingProps> = ({
  branchId,
  handleCreateOfferRuleApi,
}) => {
  const [planDetails, setPlanDetails] = useState<any[]>([]);
  const [loadingPlanDetails, setLoadingPlanDetails] = useState(false);
  const [stdPercent, setStdPercent] = useState<number>(0);
  const [initialOffer, setInitialOffer] = useState("₹0");
  const [disableAI, setDisableAI] = useState(false);
  const [finalRange, setFinalRange] = useState<number[]>([0, 2]);
  const [finalRangeMinPrice, setFinalRangeMinPrice] = useState("₹0");
  const [finalRangeMaxPrice, setFinalRangeMaxPrice] = useState("₹0");
  const [currentPlanIndex, setCurrentPlanIndex] = useState(0);

  const currentPlan = planDetails[currentPlanIndex] || null;

  const [showLifespanDialog, setShowLifespanDialog] = useState(false);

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

 
  const handleStdPercentChange = (
    _event: Event,
    newValue: number | number[]
  ) => {
    const newStdPercent = newValue as number;
    setStdPercent(newStdPercent);

    if (!currentPlan) return;

    const price = currentPlan.actualAmount;
    const discountedPrice = price * (1 - newStdPercent / 100);

    setInitialOffer(`₹${discountedPrice.toLocaleString("en-IN")}`);

    const [_, currentMax] = finalRange;
    const newMin = newStdPercent;
    let newMax = currentMax;


    if (newMax < newMin + 3) {
      newMax = newMin + 3;
    }

    const maxSliderValue = 50;
    if (newMax > maxSliderValue) {
      newMax = maxSliderValue;
    }

    setFinalRange([newMin, newMax]);
  };


  const handleFinalRangeChange = (
    _event: Event,
    newValue: number | number[]
  ) => {
    const newRange = newValue as number[];
    let [min, max] = newRange;

    min = stdPercent;

    if (max < min + 3) {
      max = min + 3;
    }

    const maxSliderValue = 50;
    if (max > maxSliderValue) {
      max = maxSliderValue;
    }
    
    const finalUpdatedRange = [min, max];
    setFinalRange(finalUpdatedRange);

    if (!currentPlan) return;

    const price = currentPlan.actualAmount;
    const minPrice = price * (1 - finalUpdatedRange[0] / 100);
    const maxPrice = price * (1 - finalUpdatedRange[1] / 100);

    setFinalRangeMinPrice(`₹${minPrice.toLocaleString("en-IN")}`);
    setFinalRangeMaxPrice(`₹${maxPrice.toLocaleString("en-IN")}`);
  };

  const stdPercentMarks = Array.from({ length: 11 }, (_, i) => ({
    value: i * 10,
    label: `${i * 10}%`,
  }));

  const finalRangeMarks = Array.from({ length: 11 }, (_, i) => ({
    value: i * 5,
    label: `${i * 10}%`,
  }));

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
            standardDiscount: 0,
            isAIActive: false,
            minAIDiscount: 0,
            maxAIDiscount: 0,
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

  useEffect(() => {
    if (currentPlan) {
      const actual = currentPlan.actualAmount ?? 0;
      const stdDiscount = currentPlan.standardDiscount ?? 0;
      const minAI = currentPlan.minAIDiscount ?? 0;
      const maxAI = currentPlan.maxAIDiscount ?? 0;
      const aiActive = currentPlan.isAIActive ?? false;

      setStdPercent(stdDiscount);

      const discountedPrice = actual * (1 - stdDiscount / 100);
      setInitialOffer(`₹${discountedPrice.toLocaleString("en-IN")}`);

      setDisableAI(!aiActive);

      setFinalRange([minAI, maxAI]);

      const minPrice = actual * (1 - minAI / 100);
      const maxPrice = actual * (1 - maxAI / 100);
      setFinalRangeMinPrice(`₹${minPrice.toLocaleString("en-IN")}`);
      setFinalRangeMaxPrice(`₹${maxPrice.toLocaleString("en-IN")}`);
    }
  }, [currentPlan]);

  const updateCurrentPlan = () => {
    setPlanDetails((prevPlans) =>
      prevPlans.map((plan, index) =>
        index === currentPlanIndex
          ? {
              ...plan,
              standardDiscount: stdPercent,
              isAIActive: !disableAI,
              minAIDiscount: finalRange[0],
              maxAIDiscount: finalRange[1],
            }
          : plan
      )
    );
  };

  useEffect(() => {
    fetchPlanDetails();
  }, []);

  const handleSendOfferLifespan = () => {
    const payload: OfferRulePayload = {
      pricingConfig: {
        plans: planDetails,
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

  return (
    <Box className="right-panel-card">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      {planDetails.length === 0 ? (
        <>
          <Typography variant="h6">No plan to display</Typography>
        </>
      ) : (
        <>
          <Typography variant="h6" className="section-title">
            Plan Basics
          </Typography>

          <Box className="plan-basics-grid">
            <Box className="plan-basic-item">
              <Typography className="plan-basic-label">Duration</Typography>
              <TextField
                variant="outlined"
                value={`${currentPlan.duration} Months`}
                fullWidth
                disabled
                className="plan-basic-value-field"
              />
            </Box>

            <Box className="plan-basic-item">
              <Typography className="plan-basic-label">Plan Name</Typography>
              <TextField
                variant="outlined"
                value={currentPlan.name}
                fullWidth
                disabled
                className="plan-basic-value-field"
              />
            </Box>

            <Box className="plan-basic-item">
              <Typography className="plan-basic-label">Actual Price</Typography>
              <TextField
                variant="outlined"
                value={currentPlan.actualAmount}
                fullWidth
                disabled
                className="plan-basic-value-field"
              />
            </Box>
          </Box>

          <Typography variant="h6" className="section-title">
            Discount Framework
          </Typography>

          <Box className="discount-section">
            <Box className="discount-item">
              <Typography className="discount-label">Standard %</Typography>
              <Box className="slider-and-value-container">
                <Slider
                  value={stdPercent}
                  onChange={handleStdPercentChange}
                  valueLabelDisplay="on"
                  marks={stdPercentMarks}
                  min={0}
                  max={100}
                  className="discount-slider"
                />
              </Box>
            </Box>

            <Box className="initial-offer-row">
              <Typography variant="body1" className="initial-offer-label">
                Standard Offer
              </Typography>
              <TextField
                variant="outlined"
                value={initialOffer}
                className="initial-offer-field"
                size="small"
              />
            </Box>
          </Box>

          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={disableAI}
                onChange={(e) => setDisableAI(e.target.checked)}
                name="disableAI"
              />
            }
            label="Disable AI"
            className="disable-ai-checkbox"
          />

          <Box className="discount-section">
            <Box className="discount-item">
              <Typography variant="body1" className="discount-label">
                Final Range
              </Typography>
              <Box className="slider-and-value-container">
                <Slider
                  value={finalRange}
                  onChange={handleFinalRangeChange}
                  valueLabelDisplay="on"
                  marks={finalRangeMarks}
                  min={0}
                  max={50}
                  className="discount-slider"
                  disabled={disableAI}
                />
              </Box>
            </Box>

            <Box className="final-range-values">
              <TextField
                variant="outlined"
                value={finalRangeMinPrice}
                className="final-range-field"
                size="small"
                disabled={disableAI}
              />
              <Typography className="to-label">-</Typography>
              <TextField
                variant="outlined"
                value={finalRangeMaxPrice}
                className="final-range-field"
                size="small"
                disabled={disableAI}
              />
            </Box>
          </Box>

          <DialogActions className="value-rules-dialog-actions">
            {currentPlanIndex > 0 && (
              <Button
                variant="outlined"
                className="previous-button"
                onClick={() => {
                  updateCurrentPlan();
                  setCurrentPlanIndex((prev) => prev - 1);
                }}
              >
                Previous Plan
              </Button>
            )}

            {currentPlanIndex < planDetails.length - 1 ? (
              <Button
                variant="contained"
                className="next-button"
                onClick={() => {
                  updateCurrentPlan();
                  setCurrentPlanIndex((prev) => prev + 1);
                }}
              >
                Next Plan
              </Button>
            ) : (
              <Button
                variant="contained"
                className="next-button"
                endIcon={<ArrowForwardIcon />}
                onClick={() => {
                  updateCurrentPlan();
                  setShowLifespanDialog(true);
                }}
              >
                Save & Next
              </Button>
            )}
          </DialogActions>
        </>
      )}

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
              onClick={handleSendOfferLifespan}
              disabled={!startDate || !endDate}
            >
              Send
            </Button>
          </Box>
        </Box>
      </Dialog>
    </Box>
  );
};

export default PlanPricing;
