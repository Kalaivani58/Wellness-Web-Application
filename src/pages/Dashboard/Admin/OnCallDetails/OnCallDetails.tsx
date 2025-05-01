import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Stack,
  Switch,
  TextField,
  Typography,
  MenuItem,
  Slider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { apiGet, apiPost, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import {
  parseAndFormatUTCDateTime,
  convertToTimestamp,
} from "../../../../utils/TimeUtils";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  LocalizationProvider,
  TimePicker,
  DatePicker,
} from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import { InputBaseComponentProps } from "@mui/material/InputBase";
import "./OnCallDetails.scss";

type OnCallDetailsProps = {
  open: boolean;
  onClose: () => void;
  leadId: 10;
  onCreate: () => void;
};

interface PlanDetails {
  id: number;
  planName: string;
  planDuration: number;
  actualAmount: number;
  standardDiscountPercentage: number;
  standardAmount: number;
  minDiscountPercentage: number;
  maxDiscountPercentage: number;
  branchId: number;
  createdBy: number;
}

interface Goody {
  id: number;
  goodyName: string;
  isActive: boolean;
  createdBy: string;
}

// interface Checklist {
//   id: number;
//   itemName: string;
// }

interface FunnelStage {
  id: number;
  name: string;
  isActive: boolean;
  position: number;
  branchId: number;
  checklists: string[];
}

interface Lead {
  id: number;
  name: string;
  phoneNumber: string;
  whatsappNumber: string;
  appDownloaded: boolean;
  source: { id: number; name: string } | null;
  currentStageId: number;
  isSalesWon: boolean;
  recentCallId?: number;
  branchId: number;
  assignedTo?: number;
  followUp: number | undefined;
  trialClass: boolean;
  lostReason: { id: number; reason: string } | null;
}

interface OfferDiscussed {
  id: number;
  leadId: number;
  stageId: number;
  disscussedPlanId: number;
  standardPlanAmount: number;
  disscussedAmount: number;
  offerStatus: string;
  offerType: string;
}

interface RequestedOffer {
  discountPercentage: number;
  finalPrice: number;
}

const OnCallDetails: React.FC<OnCallDetailsProps> = ({
  open,
  onClose,
  leadId,
  onCreate,
}) => {
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [plans, setPlans] = useState<PlanDetails[]>([]);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<PlanDetails | null>(null);
  const [funnelStageDetails, setFunnelStageDetails] =
    useState<FunnelStage | null>(null);
  const [goodies, setGoodies] = useState<Goody[]>([]);
  const [leadDetails, setLeadDetails] = useState<Lead | null>(null);
  const [offerDiscussed, setOfferDiscussed] = useState<OfferDiscussed | null>(
    null
  );

  const [requestedOffer, setRequestedOffer] = useState<RequestedOffer | null>(
    null
  );
  const [followUpDate, setFollowUpDate] = useState<Dayjs | null>(dayjs());
  const [followUpTime, setFollowUpTime] = useState<Dayjs | null>(dayjs());

  const [isOfferAccepted, setIsOfferAccepted] = useState(false);
  const [reinstatedOffer, setReinstatedOffer] = useState<number | null>(null);
  const [lostReasons, setLostReasons] = useState<
    { id: number; reason: string }[]
  >([]);
  const [selectedLostReasonId, setSelectedLostReasonId] = useState<
    number | null
  >(null);
  const [otherReasonText, setOtherReasonText] = useState<string>("");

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

  useEffect(() => {
    fetchLeadDetails(leadId);
    fetchDiscussedDetails(leadId);
    fetchLostReasons();
  }, []);

  const fetchFunnelStages = (branchId: number) => {
    const url = `${API.GET_FUNNEL_STAGES}?branchId=${branchId}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setFunnelStages(response?.data.stages || []);
        } else {
          setFunnelStages([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setFunnelStages([]);
        showAlert(
          "Error occurred while fetching funnel stages. Please try again.",
          "error"
        );
      });
  };

  const fetchLeadDetails = (leadId: number | null) => {
    apiGet(`${API.GET_LEAD_DETAILS}/${leadId}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const lead = response?.data?.lead;
          setLeadDetails(lead);
          fetchPlans(Number(lead.branchId));
          fetchGoodies(Number(lead.branchId));
          fetchFunnelStageDetails(Number(lead.currentStageId));
          fetchFunnelStages(Number(lead.branchId));

          const { date, time } = parseAndFormatUTCDateTime(lead.followUp);

          const [day, month, year] = date.split("/");
          const formattedDate = `${year}-${month}-${day}`;

          const fullDateTime = `${formattedDate} ${time}`;
          const followUp = dayjs(fullDateTime, "YYYY-MM-DD HH:mm");

          setFollowUpDate(dayjs(formattedDate));
          setFollowUpTime(followUp);
        } else {
          showAlert(message, "error");
          setLeadDetails(null);
        }
      })
      .catch(() => {
        showAlert("Failed to fetch lead details. Please try again.", "error");
        setLeadDetails(null);
      });
  };

  const fetchFunnelStageDetails = (stageId: number) => {
    apiGet(`${API.GET_FUNNEL_STAGE_INFO}/${stageId}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const stageDetails = response?.data.stage;
          setFunnelStageDetails(stageDetails);
        } else {
          showAlert(message, "error");
          setFunnelStageDetails(null);
        }
      })
      .catch(() => {
        showAlert(
          "Failed to fetch checklist items. Please try again.",
          "error"
        );
        setFunnelStageDetails(null);
      });
  };

  const fetchGoodies = (branchId: number) => {
    apiGet(`${API.GET_GOODIES_LIST}?branchId=${branchId}`)
      .then((data) => {
        if (data.status.code === 1000) {
          setGoodies(data.data.goodies);
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while fetching goodies",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to fetch goodies. Please try again.", "error");
      });
  };

  const fetchDiscussedDetails = (leadId: number | null, stageId?: number) => {
    let url = API.GET_OFFER_DISCUSSED;

    const queryParams: string[] = [];
    if (leadId) queryParams.push(`leadId=${leadId}`);
    if (stageId) queryParams.push(`stageId=${stageId}`);

    if (queryParams.length) {
      url += `?${queryParams.join("&")}`;
    }

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const offerDetails = response?.data?.offer;
          setOfferDiscussed(offerDetails);
        } else if (statusCode === 4002) {
          setOfferDiscussed(null);
        } else {
          setOfferDiscussed(null);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setOfferDiscussed(null);
        showAlert(
          "Error occurred while fetching discussed offer details.",
          "error"
        );
      });
  };

  const fetchPlans = (branchId: number) => {
    apiGet(`${API.GET_PRICING_PLANS}?branchId=${branchId}`)
      .then((data) => {
        if (data.status.code === 1000) {
          const plansList = data.data.offerPlans;
          setPlans(plansList);
          if (plansList.length > 0) {
            setSelectedPlan(plansList[0]);
          }
        } else {
          setPlans([]);
          setSelectedPlan(null);
          showAlert(
            data.status.message || "Failed to fetch plans. Please try again.",
            "error"
          );
        }
      })
      .catch(() => {
        setPlans([]);
        setSelectedPlan(null);
        showAlert("Something went wrong while fetching plans.", "error");
      });
  };

  const handleRequestOffer = () => {
    apiGet(
      `${API.AUTO_GENERATE_OFFER}?leadId=${leadId}&offerPlanId=${selectedPlan?.id}`
    )
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const discount = response.data.discountPercentage;
          const finalPrice = response.data.finalPrice;
          setRequestedOffer({
            discountPercentage: discount,
            finalPrice: finalPrice,
          });
          showAlert(
            `Offer generated successfully! Final price: ₹${finalPrice} (${discount}% off)`,
            "success"
          );
        } else {
          showAlert(
            message || "Failed to generate offer. Please try again.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Something went wrong while generating offer.", "error");
      });
  };

  const handleReinstateOffer = () => {
    // setShowReinstateOfferModal(true);
    if (reinstatedOffer === null) {
      setReinstatedOffer(offerDiscussed.disscussedAmount);
    } else {
      setReinstatedOffer(null);
    }
  };

  const fetchLostReasons = () => {
    apiGet(API.GET_LOST_REASONS)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setLostReasons(response?.data.lostReasons || []);
        } else {
          setLostReasons([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setLostReasons([]);
        showAlert(
          "Error occurred while fetching lost reasons. Please try again.",
          "error"
        );
      });
  };

  const handleOfferAccepted = () => {
    setIsOfferAccepted(true);
    setLeadDetails((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        isSalesWon: true,
      };
    });
  };

  const handleCreateDiscussedDetails = () => {
    const payload = {
      leadId: leadId,
      stageId: leadDetails?.currentStageId,
      disscussedPlanId: selectedPlan?.id,
      actualAmount: selectedPlan?.actualAmount,
      standardAmount: selectedPlan?.standardAmount,
      disscussedAmount:
        reinstatedOffer ??
        requestedOffer?.finalPrice ??
        selectedPlan?.standardAmount,
      offerStatus: reinstatedOffer
        ? "Reinstated"
        : isOfferAccepted
        ? "Accepted"
        : "Discussed",
      offerType: reinstatedOffer
        ? "Negotiated"
        : requestedOffer
        ? "AI"
        : "Standard",
    };
    apiPost(API.CREATE_OFFER_DISCUSSED, payload)
      .then((data) => {
        if (data.status.code === 1000) {
          return;
        } else {
          showAlert(data.status.message || "Failed to create offer.", "error");
        }
      })
      .catch(() => {
        showAlert("Something went wrong while creating offer.", "error");
      });
  };

  const handleUpdateLead = () => {
    if (!leadDetails) return;

    const updatedLeadDetails: Lead = {
      ...leadDetails,
      isSalesWon: false,
      followUp: convertToTimestamp(
        followUpDate,
        followUpTime?.format("h:mm A")
      ),
      lostReason:
        selectedLostReasonId === 6
          ? { id: 6, reason: otherReasonText }
          : lostReasons.find((reason) => reason.id === selectedLostReasonId) ||
            null,
    };

    setLeadDetails(updatedLeadDetails);

    apiPut(`${API.UPDATE_LEAD}/${leadId}`, updatedLeadDetails)
      .then((data) => {
        if (data.status.code === 1000) {
          return;
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while updating lead",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to update lead. Please try again.", "error");
      });
  };

  const handleSaveUpdates = () => {
    handleUpdateLead();
    handleCreateDiscussedDetails();
    onClose();
    onCreate();
  };

  const CustomInputComponent = React.forwardRef<
    HTMLInputElement,
    InputBaseComponentProps
  >((props, ref) => {
    const { value, ...rest } = props;

    const formatDate = (date: any): string => {
      if (!date) return "";
      const d = new Date(date);
      if (isNaN(d.getTime())) return "";
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const formattedValue = value ? formatDate(value) : "";

    return <input ref={ref} {...rest} value={formattedValue} />;
  });

  return (
    <Box>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        className="on-call-details-dialog"
      >
        <DialogTitle>
          <Stack className="on-call-details-header">
            <Typography variant="h5" fontWeight="bold" color="white">
              {leadDetails?.name}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              className="on-call-details-header-content"
            >
              <Box className="on-call-details-header-stage">
                <Typography variant="body2" color="#0e7e44">
                  {funnelStageDetails?.name}
                </Typography>
              </Box>
              <IconButton onClick={onClose} sx={{ color: "white" }}>
                <CloseIcon />
              </IconButton>
            </Stack>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            className="on-call-details-content"
          >
            {/* {funnelStageDetails?.checklists?.length > 0 && ( */}
            <Box className="funnel-stage-checklists-container">
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Funnel Stage Checklist
              </Typography>

              <Box className="funnel-stage-checklists-items">
                <Stack spacing={1}>
                  {funnelStageDetails?.checklists.map((item, index) => (
                    <FormControlLabel
                      key={index}
                      control={<Checkbox color="error" size="small" />}
                      label={
                        <Typography className="checklist-item-name">
                          {item}
                        </Typography>
                      }
                    />
                  ))}
                </Stack>
              </Box>
            </Box>
            {/* )} */}

            <Box className="pricing-details-container">
              <Stack direction="row" className="pricing-details-header">
                <Typography variant="subtitle1" fontWeight="bold">
                  Pricing Details
                </Typography>
                <Button
                  variant="outlined"
                  className="select-plan-button"
                  onClick={() => setShowPlanModal(true)}
                >
                  Select Plan
                </Button>
              </Stack>

              <Stack spacing={1.5}>
                <Box className="box-style">
                  <Typography sx={{ color: "grey.800", fontSize: "0.95rem" }}>
                    Discussed plan:{" "}
                    <strong>
                      {plans.find(
                        (plan) => plan.id === offerDiscussed?.disscussedPlanId
                      )?.planName ?? "Nil"}
                    </strong>
                  </Typography>
                  <Typography sx={{ color: "grey.800", fontSize: "0.95rem" }}>
                    Discussed amount:{" "}
                    <strong>₹{offerDiscussed?.disscussedAmount ?? 0}</strong>
                  </Typography>
                </Box>
                <Typography variant="subtitle1" fontWeight="bold">
                  Plan Details
                </Typography>

                <Box className="box-style">
                  <Typography sx={{ color: "grey.800", fontSize: "0.95rem" }}>
                    Plan name:{" "}
                    <strong>{selectedPlan?.planName ?? "Nil"}</strong>
                  </Typography>
                  <Typography sx={{ color: "grey.800", fontSize: "0.95rem" }}>
                    Duration:{" "}
                    <strong>{selectedPlan?.planDuration ?? 0} months</strong>
                  </Typography>
                </Box>

                <Box className="box-style">
                  <Typography sx={{ color: "grey.800", fontSize: "0.95rem" }}>
                    Actual amount:{" "}
                    <strong>₹{selectedPlan?.actualAmount ?? 0}</strong>
                  </Typography>
                  <Typography sx={{ color: "grey.800", fontSize: "0.95rem" }}>
                    Standard amount: -{selectedPlan?.standardDiscountPercentage}
                    % <strong>₹{selectedPlan?.standardAmount ?? 0}</strong>
                  </Typography>
                </Box>

                <Box className="box-style">
                  <Box className="request-offer-box">
                    <Button
                      variant="contained"
                      className="request-offer-button"
                      disabled={!!requestedOffer}
                      onClick={handleRequestOffer}
                    >
                      Request Offer
                    </Button>
                    {requestedOffer && (
                      <Typography className="request-offer-price">
                        {requestedOffer.discountPercentage}% off - ₹
                        {requestedOffer.finalPrice}
                      </Typography>
                    )}
                  </Box>
                  <Button
                    variant="outlined"
                    onClick={handleOfferAccepted}
                    className="offer-accepted-button"
                  >
                    Offer Accepted
                  </Button>
                </Box>
              </Stack>
            </Box>
          </Stack>
        </DialogContent>

        <DialogContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems="stretch"
          >
            <Box className="next-follow-up-details">
              <Box>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Next Follow-up
                </Typography>

                <Stack direction="row" spacing={2} mb={2}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Date"
                      value={followUpDate}
                      onChange={(newValue) => {
                        if (newValue) {
                          setFollowUpDate(newValue);
                        }
                      }}
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          InputLabelProps: {
                            shrink: true,
                          },
                          InputProps: {
                            inputComponent: CustomInputComponent,
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <TimePicker
                      label="Follow Up Time"
                      value={followUpTime}
                      onChange={(newValue) => {
                        if (newValue) {
                          setFollowUpTime(newValue);
                        }
                      }}
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          InputLabelProps: {
                            shrink: true,
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Stack>
              </Box>

              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <Typography fontWeight="medium" fontSize="0.95rem">
                  Trial Class
                </Typography>
                <Switch
                  checked={leadDetails?.trialClass}
                  onChange={() =>
                    setLeadDetails((prev) => {
                      if (!prev) return prev;

                      return {
                        ...prev,
                        trialClass: !prev.trialClass,
                      };
                    })
                  }
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: "green",
                    },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      backgroundColor: "green",
                    },
                  }}
                />
              </Box>
            </Box>

            <Box className="goodies-container">
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Included Goodies
              </Typography>

              <Stack spacing={0.5} alignItems="flex-start" flex={1}>
                {goodies.map((item, idx) => (
                  <Typography
                    key={idx}
                    sx={{ fontSize: "0.9rem", color: "grey.800" }}
                  >
                    {item.goodyName}
                  </Typography>
                ))}
              </Stack>
            </Box>
          </Stack>

          <Box width="100%" mt={2}>
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                variant={reinstatedOffer ? "contained" : "outlined"}
                onClick={handleReinstateOffer}
                className={
                  reinstatedOffer
                    ? "reinstated-button"
                    : "reinstate-offer-button"
                }
              >
                {reinstatedOffer ? "Reinstated" : "Reinstate Offer"}
              </Button>

              <TextField
                select
                label="Lost Reason"
                variant="standard"
                value={selectedLostReasonId || ""}
                onChange={(e) => {
                  const newReasonId = Number(e.target.value);
                  setSelectedLostReasonId(newReasonId);
                  if (newReasonId !== 6) {
                    setOtherReasonText("");
                  }
                }}
                sx={{ minWidth: 200 }}
              >
                {lostReasons.map((reason) => (
                  <MenuItem key={reason.id} value={reason.id}>
                    {reason.reason}
                  </MenuItem>
                ))}
              </TextField>

              {selectedLostReasonId === 6 && (
                <TextField
                  label="Please specify"
                  variant="standard"
                  value={otherReasonText}
                  onChange={(e) => setOtherReasonText(e.target.value)}
                  sx={{ mt: 2 }}
                />
              )}

              <TextField
                select
                label="Move to"
                variant="standard"
                value={leadDetails?.currentStageId || ""}
                onChange={(e) => {
                  const newStageId = Number(e.target.value);
                  setLeadDetails((prev) =>
                    prev ? { ...prev, currentStageId: newStageId } : prev
                  );
                }}
                sx={{ minWidth: 200 }}
              >
                {funnelStages
                  .filter((stage) => {
                    const currentStage = funnelStages.find(
                      (s) => s.id === leadDetails?.currentStageId
                    );
                    return (
                      stage.isActive &&
                      stage.position >= (currentStage?.position || 0)
                    );
                  })
                  .map((stage) => (
                    <MenuItem key={stage.id} value={stage.id}>
                      {stage.name}
                    </MenuItem>
                  ))}
              </TextField>
            </Stack>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button variant="contained" color="error" onClick={handleSaveUpdates}>
            Save Updates
          </Button>
        </DialogActions>

        <Dialog
          open={showPlanModal}
          onClose={() => setShowPlanModal(false)}
          maxWidth="sm"
          fullWidth
          className="plan-details-dialog"
        >
          <DialogTitle>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography variant="h6" sx={{ color: "white" }}>
                Available Plans
              </Typography>

              <IconButton
                onClick={() => setShowPlanModal(false)}
                sx={{ color: "white" }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, py: 2 }}>
            <Stack spacing={2}>
              {plans.map((plan, idx) => {
                const isSelected = plan.planName === selectedPlan?.planName;
                return (
                  <Card
                    key={idx}
                    onClick={() => setSelectedPlan(plan)}
                    sx={{
                      border: `0.125rem solid ${isSelected ? "red" : "#ddd"}`,
                      backgroundColor: isSelected ? "#ffe5e5" : "white",
                      "&:hover": {
                        backgroundColor: "#fff0f0",
                      },
                    }}
                    className="plan-card"
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="flex-start"
                    >
                      <Box flex={1}>
                        <Box
                          display={"flex"}
                          alignItems="center"
                          justifyContent={"space-between"}
                          mb={1}
                        >
                          <Typography
                            variant="subtitle1"
                            fontWeight="bold"
                            mb={1}
                          >
                            {plan.planName}
                          </Typography>

                          <Box
                            sx={{
                              whiteSpace: "nowrap",
                            }}
                            className="plan-duration"
                          >
                            {plan.planDuration} months
                          </Box>
                        </Box>

                        <Box
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Box>
                            <Typography
                              sx={{ fontSize: "0.875rem", color: "grey.700" }}
                            >
                              Actual:{" "}
                              <strong style={{ color: "black" }}>
                                ₹{plan.actualAmount}
                              </strong>
                            </Typography>
                            <Typography
                              sx={{ fontSize: "0.875rem", color: "grey.700" }}
                            >
                              Standard:{" "}
                              <strong style={{ color: "black" }}>
                                ₹{plan.standardAmount}
                              </strong>
                            </Typography>
                          </Box>
                          <Box textAlign={"right"}>
                            <Typography
                              sx={{ fontSize: "0.875rem", color: "grey.700" }}
                            >
                              Discount:{" "}
                              <strong style={{ color: "black" }}>
                                {plan.standardDiscountPercentage} %
                              </strong>
                            </Typography>
                            <Typography
                              sx={{ fontSize: "0.875rem", color: "grey.700" }}
                            >
                              {plan.maxDiscountPercentage &&
                              plan.minDiscountPercentage ? (
                                <>
                                  Range{" "}
                                  <strong style={{ color: "black" }}>{plan.minDiscountPercentage} %</strong>{" "}
                                  -{" "}
                                  <strong style={{ color: "black" }}>{plan.maxDiscountPercentage} %</strong>
                                </>
                              ) : (
                                ""
                              )}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Stack>
                  </Card>
                );
              })}
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              variant="contained"
              onClick={() => {
                setShowPlanModal(false);
              }}
              className="select-plan-button"
            >
              Select Plan
            </Button>
          </DialogActions>
        </Dialog>
      </Dialog>
    </Box>
  );
};

export default OnCallDetails;
