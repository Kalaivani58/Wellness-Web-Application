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
  Divider,
  Table,
  TableBody,
  TableRow,
  TableCell,
} from "@mui/material";
import CheckBoxOutlinedIcon from "@mui/icons-material/CheckBoxOutlined";
import CloseIcon from "@mui/icons-material/Close";
import ReEngageIcon from "../../../../assets/media/images/interaction.png";
import GoodiesIcon from "../../../../assets/media/images/goodies.png";
import { apiGet, apiPost, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import CommentsPopup from "./CommentsPopup/CommentsPopup";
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
  leadId: number | null;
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
  const [openCommentsPopup, setOpenCommentsPopup] = useState(false);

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
      {/* <Dialog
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
        </DialogActions> */}

      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        className="on-call-details-dialog"
      >
        <DialogTitle display="flex" justifyContent="flex-end">
          <IconButton onClick={onClose} sx={{ color: "black", mr: 1 }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ px: "1.5rem" }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
            {/* <Box
              flex={1}
              p={3}
              bgcolor="#2EAD841A"
              borderRadius={3}
            >
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography variant="h5" fontWeight="bold">
                  {leadDetails?.name}
                </Typography>
              </Box>

              <Typography variant="subtitle1" fontWeight="medium" mb={3}>
                {funnelStageDetails?.name}
              </Typography>

              <Box mb={3}>
                <Typography variant="h6" fontWeight="bold" mb={1}>
                  Pricing Details
                </Typography>
                <Typography variant="body2" mb={0.5}>
                  Discussed Plan:{" "}
                  <strong>
                    {plans.find(
                      (plan) => plan.id === offerDiscussed?.disscussedPlanId
                    )?.planName ?? "Nil"}
                  </strong>
                </Typography>
                <Typography variant="body2">
                  Discussed Amount:{" "}
                  <strong>₹{offerDiscussed?.disscussedAmount ?? 0}</strong>
                </Typography>
              </Box>


              <Box mb={3}>
                <Typography variant="h6" fontWeight="bold" mb={1}>
                  Plan Details
                </Typography>
                <Typography variant="body2" mb={0.5}>
                  Plan Name: <strong>{selectedPlan?.planName ?? "Nil"}</strong>
                </Typography>
                <Typography variant="body2" mb={0.5}>
                  Duration:{" "}
                  <strong>{selectedPlan?.planDuration ?? 0} months</strong>
                </Typography>
                <Typography variant="body2">
                  Actual Amount:{" "}
                  <strong>₹{selectedPlan?.actualAmount ?? 0}</strong>
                </Typography>
              </Box>

              <Stack spacing={2} mt={3}>
                <Button
                  variant="contained"
                  fullWidth
                  sx={{
                    backgroundColor: "#E9F5EE",
                    color: "#0E7E44",
                    fontWeight: "bold",
                  }}
                  onClick={() => setShowPlanModal(true)}
                >
                  Select Plan
                </Button>

                <Button
                  variant="contained"
                  fullWidth
                  sx={{
                    backgroundColor: requestedOffer ? "grey.400" : "#E9F5EE",
                    color: "#0E7E44",
                    fontWeight: "bold",
                  }}
                  onClick={handleRequestOffer}
                  disabled={!!requestedOffer}
                >
                  {requestedOffer ? "Offer Requested" : "Request Offer"}
                </Button>

                <Button
                  variant="contained"
                  fullWidth
                  sx={{
                    backgroundColor: "#E9F5EE",
                    color: "#0E7E44",
                    fontWeight: "bold",
                  }}
                  onClick={handleOfferAccepted}
                >
                  Offer Accepted
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  sx={{ borderColor: "#E9F5EE", color: "#E9F5EE" }}
                  onClick={handleReinstateOffer}
                >
                  {reinstatedOffer ? "Reinstated" : "Reinstate Offer"}
                </Button>
              </Stack>
            </Box> */}

            <Box flex={1} borderRadius={3}>
              <Box
                display="flex"
                justifyContent="space-between"
                flexDirection="column"
                mb={2}
              >
                {/* <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                > */}
                <Typography variant="h5" fontWeight="500" fontSize="2.1rem">
                  {leadDetails?.name}
                </Typography>
                {/* </Box> */}

                <Typography variant="h6" fontWeight="400">
                  Stage - {funnelStageDetails?.name}
                </Typography>
              </Box>

              <Box
                p={3}
                bgcolor="#2EAD841A"
                borderRadius={3}
                sx={{ boxShadow: "4px 4px 6px 0px #00000040" }}
              >
                <Box mb={2}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={1}
                  >
                    <Typography variant="body1" fontWeight="bold">
                      Pricing Details
                    </Typography>
                    <Button
                      variant="contained"
                      size="small"
                      sx={{
                        backgroundColor: "#2EAD84",
                        color: "#fff",
                        border: "none",
                        fontWeight: "500",
                        textTransform: "none",
                        boxShadow: "1px 1px 4px 1px #b1b1b1",
                      }}
                      onClick={() => setShowPlanModal(true)}
                    >
                      Select Plan
                    </Button>
                  </Box>
                  <Table sx={{ width: "56%" }}>
                    <TableBody>
                      <TableRow>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          Discussed Plan
                        </TableCell>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          :
                        </TableCell>
                        <TableCell
                          sx={{
                            borderBottom: "none",
                            fontWeight: "bold",
                            padding: "0.2rem",
                          }}
                        >
                          {plans.find(
                            (plan) =>
                              plan.id === offerDiscussed?.disscussedPlanId
                          )?.planName ?? "Nil"}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          Discussed Amount :
                        </TableCell>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          :
                        </TableCell>
                        <TableCell
                          sx={{
                            borderBottom: "none",
                            fontWeight: "bold",
                            padding: "0.2rem",
                          }}
                        >
                          ₹{offerDiscussed?.disscussedAmount ?? 0}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </Box>

                <Box mb={2}>
                  <Typography variant="body1" fontWeight="bold" mb={1}>
                    Plan Details
                  </Typography>

                  <Table sx={{ width: "70%" }}>
                    <TableBody>
                      <TableRow>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          Plan Name
                        </TableCell>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          :
                        </TableCell>
                        <TableCell
                          sx={{
                            borderBottom: "none",
                            fontWeight: "bold",
                            padding: "0.2rem",
                          }}
                        >
                          {selectedPlan?.planName ?? "Nil"}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          Duration
                        </TableCell>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          :
                        </TableCell>
                        <TableCell
                          sx={{
                            borderBottom: "none",
                            fontWeight: "bold",
                            padding: "0.2rem",
                          }}
                        >
                          {selectedPlan?.planDuration ?? 0}{" "}
                          {selectedPlan?.planDuration > 1 ? "Months" : "Month"}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          Actual Price
                        </TableCell>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          :
                        </TableCell>
                        <TableCell
                          sx={{
                            borderBottom: "none",
                            fontWeight: "bold",
                            padding: "0.2rem",
                          }}
                        >
                          ₹ {selectedPlan?.actualAmount ?? 0}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          Standard Discount
                        </TableCell>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          :
                        </TableCell>
                        <TableCell
                          sx={{
                            borderBottom: "none",
                            fontWeight: "bold",
                            padding: "0.2rem",
                            color: "red",
                          }}
                        >
                          {selectedPlan?.standardDiscountPercentage ?? "0"} %
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          Standard Price
                        </TableCell>
                        <TableCell
                          sx={{ borderBottom: "none", padding: "0.2rem" }}
                        >
                          :
                        </TableCell>
                        <TableCell
                          sx={{
                            borderBottom: "none",
                            fontWeight: "bold",
                            padding: "0.2rem",
                          }}
                        >
                          ₹ {selectedPlan?.standardAmount ?? 0}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </Box>

                <Stack direction="row" mb={4} justifyContent="space-between">
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{
                      backgroundColor: "#FFFFFF",
                      color: "#2EAD84",
                      borderColor: "#2EAD84",
                      fontWeight: "500",
                      textTransform: "none",
                      boxShadow: "1px 1px 4px #2EAD84",
                    }}
                    onClick={handleRequestOffer}
                    disabled={!!requestedOffer}
                  >
                    {requestedOffer ? "Offer Requested" : "Request Offer"}
                  </Button>

                  <Button
                    variant="contained"
                    size="small"
                    sx={{
                      backgroundColor: "#2EAD84",
                      color: "#fff",
                      border: "none",
                      fontWeight: "500",
                      textTransform: "none",
                      boxShadow: "1px 1px 4px 1px #b1b1b1",
                    }}
                    onClick={handleOfferAccepted}
                  >
                    Accept Offer
                  </Button>
                </Stack>

                <Divider
                  orientation="horizontal"
                  flexItem
                  sx={{
                    borderWidth: "1px",
                    borderColor: "transparent",
                    alignSelf: "center",
                    background:
                      "linear-gradient(to right, transparent, #ccc, transparent)",
                    height: "1px",
                    width: "100%",
                    mb: 2.4,
                  }}
                />

                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{
                      backgroundColor: "#2EAD84",
                      color: "#fff",
                      border: "none",
                      fontWeight: "500",
                      textTransform: "none",
                      fontSize: "0.7rem",
                      boxShadow: "1px 1px 4px 1px #b1b1b1",
                    }}
                    onClick={handleReinstateOffer}
                  >
                    {reinstatedOffer ? "Reinstated" : "Reinstate Offer"}
                  </Button>

                  {/* <TextField
                    select
                    label="Lost Reason"
                    value={selectedLostReasonId || ""}
                    onChange={(e) => {
                      const newReasonId = Number(e.target.value);
                      setSelectedLostReasonId(newReasonId);
                      if (newReasonId !== 6) {
                        setOtherReasonText("");
                      }
                    }}
                    size="small"
                    sx={{
                      minWidth: 110,
                      maxWidth: 110,
                      "& .MuiOutlinedInput-root": {
                        boxShadow: "1px 1px 4px 1px #b1b1b1",
                        "& fieldset": {
                          borderColor: "#2EAD84",
                        },
                        "&:hover fieldset": {
                          borderColor: "#2EAD84",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "#2EAD84",
                        },
                      },
                    }}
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
                  )} */}

                  <TextField
                    select
                    label="Lost Reason"
                    value={selectedLostReasonId || ""}
                    onChange={(e) => {
                      const newReasonId = Number(e.target.value);
                      setSelectedLostReasonId(newReasonId);
                      if (newReasonId !== 6) {
                        setOtherReasonText("");
                      }
                    }}
                    size="small"
                    sx={{
                      minWidth: 110,
                      maxWidth: 110,
                      "& .MuiOutlinedInput-root": {
                        boxShadow: "1px 1px 4px 1px #b1b1b1",
                        "& fieldset": {
                          borderColor: "#2EAD84",
                        },
                        "&:hover fieldset": {
                          borderColor: "#2EAD84",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "#2EAD84",
                        },
                      },
                    }}
                  >
                    {lostReasons.map((reason) =>
                      reason.id === 6 ? (
                        <MenuItem
                          key={reason.id}
                          value={reason.id}
                          disableRipple
                        >
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography>Other:</Typography>
                            <TextField
                              variant="standard"
                              placeholder="Specify..."
                              value={otherReasonText}
                              onChange={(e) =>
                                setOtherReasonText(e.target.value)
                              }
                              sx={{
                                width: 100,
                                "& input": { fontSize: "0.8rem" },
                              }}
                              onClick={(e) => e.stopPropagation()} 
                            />
                          </Box>
                        </MenuItem>
                      ) : (
                        <MenuItem key={reason.id} value={reason.id}>
                          {reason.reason}
                        </MenuItem>
                      )
                    )}
                  </TextField>

                  <TextField
                    select
                    label="Move to"
                    value={leadDetails?.currentStageId || ""}
                    onChange={(e) => {
                      const newStageId = Number(e.target.value);
                      setLeadDetails((prev) =>
                        prev ? { ...prev, currentStageId: newStageId } : prev
                      );
                    }}
                    size="small"
                    sx={{
                      minWidth: 110,
                      maxWidth: 110,
                      "& .MuiOutlinedInput-root": {
                        boxShadow: "1px 1px 4px 1px #b1b1b1",
                        "& fieldset": {
                          borderColor: "#2EAD84",
                        },
                        "&:hover fieldset": {
                          borderColor: "#2EAD84",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "#2EAD84",
                        },
                      },
                    }}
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
            </Box>
            <Divider
              orientation="vertical"
              flexItem
              sx={{
                borderWidth: "1px",
                borderColor: "transparent",
                alignSelf: "center",
                background:
                  "linear-gradient(to bottom, transparent, #ccc, transparent)",
                width: "2px",
                height: "30rem",
              }}
            />

            <Box flex={1}>
              <Box
                mb={2}
                p={2}
                bgcolor="#2EAD841A"
                borderRadius={3}
                sx={{
                  boxShadow: "4px 4px 6px 0px #00000040",
                }}
              >
                <Box display="flex" alignItems="center">
                  <IconButton sx={{ color: "black", padding: 0 }}>
                    <CheckBoxOutlinedIcon
                      sx={{ fontSize: "1rem", fontWeight: "300" }}
                    />
                  </IconButton>
                  <Typography variant="body1" fontWeight="500" ml={1}>
                    Funnel Stage Checklist
                  </Typography>
                </Box>
                <Stack
                  spacing={1}
                  pl={2}
                  mt={1}
                  sx={{ height: 90, overflowY: "auto", overflowX: "hidden" }}
                >
                  {funnelStageDetails?.checklists.map((item, idx) => (
                    <FormControlLabel
                      key={idx}
                      control={
                        <Checkbox
                          size="small"
                          sx={{
                            padding: "2px",
                            "& .MuiSvgIcon-root": { fontSize: 14 },
                            "&.Mui-checked": {
                              color: "#2EAD84",
                            },
                          }}
                        />
                      }
                      label={
                        <Typography
                          variant="body2"
                          sx={{ fontSize: "0.85rem", ml: 0.5 }}
                        >
                          {item}
                        </Typography>
                      }
                      sx={{ alignItems: "center" }}
                    />
                  ))}
                </Stack>
              </Box>

              <Box
                mb={2}
                p={2}
                bgcolor="#2EAD841A"
                borderRadius={3}
                sx={{ boxShadow: "4px 4px 6px 0px #00000040" }}
              >
                <Box display="flex" alignItems="center">
                  <img
                    src={ReEngageIcon}
                    style={{
                      width: "1.2rem",
                      height: "1.2rem",
                      marginBottom: "1rem",
                    }}
                  />
                  <Typography variant="body1" fontWeight="500" mb={2} ml={1}>
                    Engagement
                  </Typography>
                </Box>

                <Stack direction="row" spacing={2}>
                  <Box flex={1}>
                    <TextField
                      multiline
                      placeholder="comments..."
                      minRows={5}
                      fullWidth
                      size="small"
                      sx={{
                        backgroundColor: "white",
                        boxShadow: "1px 1px 6px 2px #00000040",
                        borderColor: "none",
                        borderRadius: "0.5rem",
                        "& .MuiOutlinedInput-root": {
                          "& fieldset": {
                            borderColor: "transparent",
                          },
                          "&:hover fieldset": {
                            borderColor: "transparent",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: "transparent",
                          },
                        },
                      }}
                      onClick={() => setOpenCommentsPopup(true)}
                    />
                  </Box>

                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{
                      borderWidth: "1px",
                      borderColor: "transparent",
                      alignSelf: "center",
                      background:
                        "linear-gradient(to bottom, transparent, #ccc, transparent)",
                      width: "1px",
                      height: "8.5rem",
                    }}
                  />

                  <Stack direction="column" spacing={1.5} flex={1}>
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
                            sx: {
                              "& .MuiOutlinedInput-root": {
                                boxShadow: "1px 1px 4px 1px #b1b1b1",
                                "& fieldset": {
                                  borderColor: "#2EAD84",
                                },
                                "&:hover fieldset": {
                                  borderColor: "#2EAD84",
                                },
                                "&.Mui-focused fieldset": {
                                  borderColor: "#2EAD84",
                                },
                              },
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
                            sx: {
                              "& .MuiOutlinedInput-root": {
                                boxShadow: "1px 1px 4px 1px #b1b1b1",
                                "& fieldset": {
                                  borderColor: "#2EAD84",
                                },
                                "&:hover fieldset": {
                                  borderColor: "#2EAD84",
                                },
                                "&.Mui-focused fieldset": {
                                  borderColor: "#2EAD84",
                                },
                              },
                            },
                          },
                        }}
                      />
                    </LocalizationProvider>

                    <Box
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Typography fontWeight="400" fontSize="1rem" ml={0.5}>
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
                            color: "#2EAD84",
                          },
                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                            {
                              backgroundColor: "#2EAD84",
                            },
                        }}
                      />
                    </Box>
                  </Stack>
                </Stack>
              </Box>

              <Box
                mb={2}
                p={2}
                bgcolor="#2EAD841A"
                borderRadius={3}
                sx={{
                  boxShadow: "4px 4px 6px 0px #00000040",
                }}
              >
                <Box display="flex" alignItems="center" mb={1}>
                  <img
                    src={GoodiesIcon}
                    style={{
                      width: "1.2rem",
                      height: "1.2rem",
                    }}
                  />
                  <Typography variant="body1" fontWeight="500" ml={1}>
                    Available Goodies
                  </Typography>
                </Box>

                <Stack
                  spacing={0.5}
                  component="ul"
                  sx={{
                    paddingLeft: 5,
                    margin: 0,
                    height: 87,
                    overflowY: "auto",
                    overflowX: "hidden",
                  }}
                >
                  {goodies.map((item, idx) => (
                    <Typography
                      key={idx}
                      component="li"
                      sx={{
                        fontSize: "0.9rem",
                        color: "grey.800",
                        listStyleType: "disc",
                      }}
                    >
                      {item.goodyName}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: "right" }}>
          <Button
            variant="contained"
            sx={{
              backgroundColor: "#2EAD84",
              color: "#fff",
              border: "none",
              fontWeight: "500",
              textTransform: "none",
              boxShadow: "1px 1px 4px 1px #b1b1b1",
            }}
            onClick={handleSaveUpdates}
          >
            Save Updates
          </Button>
        </DialogActions>

        <Dialog
          open={showPlanModal}
          onClose={() => setShowPlanModal(false)}
          className="plan-details-dialog"
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography variant="h6">Available Plans</Typography>

              <IconButton
                onClick={() => setShowPlanModal(false)}
                sx={{ color: "black" }}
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
                  // <Card
                  //   key={idx}
                  //   onClick={() => setSelectedPlan(plan)}
                  //   sx={{
                  //     border: `0.125rem solid ${isSelected ? "#2EAD84" : "#ddd"}`,
                  //     backgroundColor: "white",
                  //     "&:hover": {
                  //       // border: "0.125rem solid #2EAD84",
                  //       boxShadow: "1px 1px 6px #2EAD84",
                  //     },
                  //   }}
                  //   className="plan-card"
                  // >
                  //   <Stack
                  //     direction="row"
                  //     justifyContent="space-between"
                  //     alignItems="flex-start"
                  //   >
                  //     <Box flex={1}>
                  //       <Box
                  //         display={"flex"}
                  //         alignItems="center"
                  //         justifyContent={"space-between"}
                  //         mb={1}
                  //       >
                  //         <Typography
                  //           variant="subtitle1"
                  //           fontWeight="bold"
                  //           mb={1}
                  //         >
                  //           {plan.planName}
                  //         </Typography>

                  //         <Box
                  //           sx={{
                  //             whiteSpace: "nowrap",
                  //           }}
                  //           className="plan-duration"
                  //         >
                  //           {plan.planDuration} months
                  //         </Box>
                  //       </Box>

                  //       <Box
                  //         display="flex"
                  //         justifyContent="space-between"
                  //         alignItems="center"
                  //       >
                  //         <Box>
                  //           <Typography
                  //             sx={{ fontSize: "0.875rem", color: "grey.700" }}
                  //           >
                  //             Actual:{" "}
                  //             <strong style={{ color: "black" }}>
                  //               ₹{plan.actualAmount}
                  //             </strong>
                  //           </Typography>
                  //           <Typography
                  //             sx={{ fontSize: "0.875rem", color: "grey.700" }}
                  //           >
                  //             Standard:{" "}
                  //             <strong style={{ color: "black" }}>
                  //               ₹{plan.standardAmount}
                  //             </strong>
                  //           </Typography>
                  //         </Box>
                  //         <Box textAlign={"right"}>
                  //           <Typography
                  //             sx={{ fontSize: "0.875rem", color: "grey.700" }}
                  //           >
                  //             Discount:{" "}
                  //             <strong style={{ color: "black" }}>
                  //               {plan.standardDiscountPercentage} %
                  //             </strong>
                  //           </Typography>
                  //           <Typography
                  //             sx={{ fontSize: "0.875rem", color: "grey.700" }}
                  //           >
                  //             {plan.maxDiscountPercentage &&
                  //             plan.minDiscountPercentage ? (
                  //               <>
                  //                 Range{" "}
                  //                 <strong style={{ color: "black" }}>{plan.minDiscountPercentage} %</strong>{" "}
                  //                 -{" "}
                  //                 <strong style={{ color: "black" }}>{plan.maxDiscountPercentage} %</strong>
                  //               </>
                  //             ) : (
                  //               ""
                  //             )}
                  //           </Typography>
                  //         </Box>
                  //       </Box>
                  //     </Box>
                  //   </Stack>
                  // </Card>

                  <Card
                    key={idx}
                    onClick={() => setSelectedPlan(plan)}
                    sx={{
                      border: `2px solid ${isSelected ? "#2EAD84" : "#ddd"}`,
                      borderRadius: "12px",
                      backgroundColor: "white",
                      boxShadow: isSelected
                        ? "0px 0px 6pxrgb(201, 201, 201)"
                        : "none",
                      // transition: "box-shadow 0.3s ease, border 0.3s ease",
                      "&:hover": {
                        boxShadow: "0px 0px 6px #2EAD84",
                        border: "1px solid #2ead84",
                      },
                      px: 2,
                      py: 1,
                      cursor: "pointer",
                    }}
                  >
                    <Stack spacing={1}>
                      {/* Top: Plan Name */}
                      <Typography
                        variant="subtitle1"
                        fontWeight="bold"
                        // textAlign="center"
                      >
                        {plan.planName}
                      </Typography>

                      {/* First Row: Price label & Duration */}
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography
                          variant="body2"
                          sx={{ color: "grey.900", fontWeight: "500" }}
                        >
                          Price
                        </Typography>
                        <Typography variant="body2">
                          <span
                            style={{ color: "grey.800", fontWeight: "400" }}
                          >
                            Duration:{" "}
                          </span>
                          <span
                            style={{ color: "grey.900", fontWeight: "500" }}
                          >
                            {plan.planDuration} Month
                            {plan.planDuration > 1 ? "s" : ""}
                          </span>
                        </Typography>
                      </Stack>

                      {/* Second Row: Prices & Range */}
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{ color: "grey.700" }}
                          >
                            <span
                              style={{
                                textDecoration: "line-through",
                                color: "#aaa",
                              }}
                            >
                              ₹{plan.actualAmount}
                            </span>{" "}
                            <span
                              style={{ color: "grey.900", fontWeight: "500" }}
                            >
                              ₹{plan.standardAmount}
                            </span>
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="body2">
                            <span
                              style={{ color: "grey.800", fontWeight: "400" }}
                            >
                              Range:{" "}
                            </span>
                            <span
                              style={{ color: "grey.900", fontWeight: "500" }}
                            >
                              {plan.minDiscountPercentage}% -{" "}
                              {plan.maxDiscountPercentage}%
                            </span>
                          </Typography>
                        </Box>
                      </Stack>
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

      <CommentsPopup
        open={openCommentsPopup}
        onClose={() => setOpenCommentsPopup(false)}
      />
    </Box>
  );
};

export default OnCallDetails;
