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
  Divider,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Tooltip,
} from "@mui/material";
import CheckBoxOutlinedIcon from "@mui/icons-material/CheckBoxOutlined";
import CloseIcon from "@mui/icons-material/Close";
import ReEngageIcon from "../../../../../assets/media/images/interaction.png";
import GoodiesIcon from "../../../../../assets/media/images/goodies.png";
import { apiGet, apiPost, apiPut } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import CommentsPopup from "./CommentsPopup/CommentsPopup";
import {
  parseAndFormatUTCDateTime,
  convertToTimestamp,
} from "../../../../../utils/TimeUtils";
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
  isSalesWon: boolean | null;
  recentCallId?: number;
  branchId: number;
  assignedTo?: number;
  followUp: number | undefined;
  trialClass: boolean;
  lostReason: { id: number; reason: string } | null;
  lostCategory: number | null;
  comments: string;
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
  planId: number;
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
  const [comments, setComments] = useState("");
  const [openCommentsPopup, setOpenCommentsPopup] = useState(false);
  const [initialStageId, setInitialStageId] = useState<number | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [isSelectingLostReason, setIsSelectingLostReason] = useState(false);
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
          setInitialStageId(lead.currentStageId);
          fetchPlans(Number(lead.branchId));
          fetchGoodies(Number(lead.branchId));
          fetchFunnelStageDetails(Number(lead.currentStageId));
          fetchFunnelStages(Number(lead.branchId));
          setComments(lead.comments);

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
            planId: selectedPlan?.id || 0,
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

      followUp: convertToTimestamp(
        followUpDate,
        followUpTime?.format("h:mm A")
      ),
      lostReason:
        selectedLostReasonId === 7
          ? { id: 7, reason: otherReasonText }
          : lostReasons.find((reason) => reason.id === selectedLostReasonId) ||
          null,
      isSalesWon:
        selectedLostReasonId === null ||
          selectedLostReasonId === undefined ||
          selectedLostReasonId === 0
          ? null
          : false,

      lostCategory:
        selectedLostReasonId === null ||
          selectedLostReasonId === undefined ||
          selectedLostReasonId === 0
          ? null
          : 1,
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
          <IconButton
            onClick={() => {
              onClose();
            }}
            className="close-icon"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ px: "1.5rem" }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
            <Box className="left-container">
              <Box className="lead-detail-container">
                <Typography variant="h5" fontWeight="700" fontSize="1.625rem">
                  {leadDetails?.name}
                </Typography>

                <Typography variant="h6" fontWeight="600" fontSize="1.5rem">
                  Stage - {funnelStageDetails?.name}
                </Typography>
              </Box>

              <Box className="pricing-details-container">
                <Box className="previously-discussed-plan">
                  <Box className="previously-discussed-plan-header">
                    <Typography
                      variant="body1"
                      fontWeight="700"
                      fontSize="1rem"
                    >
                      Pricing Details
                    </Typography>
                    {!isOfferAccepted && (
                      <Button
                        variant="contained"
                        size="small"
                        className="select-plan-button"
                        onClick={() => setShowPlanModal(true)}
                        disabled={selectedLostReasonId !== null}
                      >
                        Select Plan
                      </Button>
                    )}
                  </Box>

                  <Table sx={{ width: "80%" }}>
                    <TableBody>
                      <TableRow>
                        <TableCell className="row-label">
                          Discussed Plan
                        </TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          {plans.find(
                            (plan) =>
                              plan.id === offerDiscussed?.disscussedPlanId
                          )?.planName ?? "Nil"}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">
                          Discussed Amount
                        </TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          ₹{offerDiscussed?.disscussedAmount ?? 0}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={3}></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={3}></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={3}></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          sx={{
                            fontWeight: "700",
                            fontSize: "1rem",
                          }}
                        >
                          Plan Details
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={3}></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">Plan Name</TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          {selectedPlan?.planName ?? "Nil"}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">Duration</TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          {selectedPlan?.planDuration ?? 0}{" "}
                          {selectedPlan?.planDuration > 1 ? "Months" : "Month"}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">
                          Actual Price
                        </TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          ₹{selectedPlan?.actualAmount ?? 0}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">
                          Standard Discount
                        </TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value" sx={{ color: "red" }}>
                          {selectedPlan?.standardDiscountPercentage ?? "0"} %
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">
                          Standard Price
                        </TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          ₹{selectedPlan?.standardAmount ?? 0}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </Box>

                <Stack className="action-buttons-container">
                  <Box
                    display={"flex"}
                    flexDirection={"row"}
                    alignItems={"center"}
                    gap={1}
                    minHeight="32px"
                  >
                    {!requestedOffer && !isOfferAccepted && (
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={handleRequestOffer}
                        className="action-button"
                        sx={{ height: "32px" }}
                        disabled={selectedLostReasonId !== null}
                      >
                        Request Offer
                      </Button>
                    )}

                    {requestedOffer && !isOfferAccepted && (
                      <Typography
                        variant="body1"
                        alignSelf="center"
                        fontWeight="500"
                        fontSize="1rem"
                        sx={{ lineHeight: "32px" }}
                      >
                        {(!requestedOffer || requestedOffer?.planId !== selectedPlan?.id) && !isOfferAccepted && (
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={handleRequestOffer}
                            className="action-button"
                            sx={{ height: "32px" }}
                            disabled={selectedLostReasonId !== null}
                          >
                            {requestedOffer ? "Request Offer" : "Request Offer"}
                          </Button>
                        )} Final Price : <Typography variant="caption" fontWeight= "600" fontSize="1rem">₹{requestedOffer.finalPrice}</Typography>
                      </Typography>
                    )}

                    {isOfferAccepted && (
                      <Typography
                        variant="body2"
                        alignSelf="center"
                        fontWeight="600"
                        fontSize="1rem"
                        sx={{
                          color: "success.main",
                          lineHeight: "32px",
                        }}
                      >
                        {requestedOffer ? (
                          <Typography
                            variant="body2"
                            alignSelf="center"
                            fontWeight="600"
                            fontSize="1rem"
                            sx={{
                              color: "#000",
                              lineHeight: "32px",
                            }}
                          >
                            Final Offer Price: ₹{requestedOffer.finalPrice}
                          </Typography>
                        ) : (
                          "Offer Accepted Successfully! 🎉"
                        )}
                      </Typography>
                    )}
                  </Box>

                  {!isOfferAccepted && (
                    <Button
                      variant="contained"
                      size="small"
                      onClick={handleOfferAccepted}
                      className="action-button"
                      sx={{ height: "32px" }}
                      disabled={selectedLostReasonId !== null}
                    >
                      Accept Offer
                    </Button>
                  )}
                </Stack>

                <Divider
                  orientation="horizontal"
                  flexItem
                  className="divider"
                  sx={{
                    height: "0.063rem",
                    width: "100%",
                    mb: "1.25rem",
                    background:
                      "linear-gradient(to right, transparent, #ccc, transparent)",
                  }}
                />

                <Stack className="action-stack">
                  {!isOfferAccepted ? (
                    <>
                      <Button
                        variant="outlined"
                        size="small"
                        className={
                          reinstatedOffer
                            ? "reinstate-button disable"
                            : "reinstate-button"
                        }
                        onClick={handleReinstateOffer}
                        disabled={reinstatedOffer !== null || selectedLostReasonId !== null}
                      >
                        {reinstatedOffer ? "Reinstated" : "Reinstate Offer"}
                      </Button>

                      <Box sx={{ position: "relative" }}>
                        <Tooltip
                          title={
                            selectedLostReasonId
                              ? `Selected: ${lostReasons.find(
                                (reason) =>
                                  reason.id === selectedLostReasonId
                              )?.reason === "Other"
                                ? `Other: ${otherReasonText}`
                                : lostReasons.find(
                                  (reason) =>
                                    reason.id === selectedLostReasonId
                                )?.reason || ""
                              }`
                              : "No reason selected"
                          }
                          placement="top"
                          arrow
                          disableHoverListener={dropdownOpen}
                          disableFocusListener={dropdownOpen}
                          disableTouchListener={dropdownOpen}
                        >
                          <TextField
                            select
                            label="Lost Reason"
                            value={selectedLostReasonId || ""}
                            onChange={(e) => {
                              const newReasonId = Number(e.target.value);

                              if (newReasonId === selectedLostReasonId) {
                                setSelectedLostReasonId(null);
                                setOtherReasonText("");
                                //setIsSelectingLostReason(false);
                              } else {
                                setSelectedLostReasonId(newReasonId);
                                const selectedReason = lostReasons.find(
                                  (reason) => reason.id === newReasonId
                                );
                                if (selectedReason?.reason !== "Other") {
                                  setOtherReasonText("");
                                }

                              }
                              setIsSelectingLostReason(false);
                              setDropdownOpen(false);

                            }}
                            size="small"
                            className="lost-reason-select"
                            slotProps={{
                              select: {
                                onOpen: () => {
                                  setDropdownOpen(true);
                                  setIsSelectingLostReason(true);
                                },
                                onClose: () => {
                                  setDropdownOpen(false);
                                },

                                MenuProps: {
                                  PaperProps: {
                                    sx: {
                                      zIndex: 9999,
                                      "& .MuiMenuItem-root": {
                                        "&.Mui-selected": {
                                          position: "relative",
                                          "&::after": {
                                            content: '"✓"',
                                            position: "absolute",
                                            right: 8,
                                            color: "primary.main",
                                            fontWeight: "bold",
                                          },
                                        },
                                      },
                                    },
                                  },
                                  TransitionProps: {
                                    onEntering: () => setDropdownOpen(true),
                                    onExited: () => setDropdownOpen(false),
                                  },
                                },
                              },
                            }}
                          >
                            {lostReasons.map((reason) =>
                              reason.reason === "Other" ? (
                                <MenuItem
                                  key={reason.id}
                                  value={reason.id}
                                  disableRipple
                                  selected={selectedLostReasonId === reason.id}
                                  onClick={(e) => {
                                    if (selectedLostReasonId === reason.id) {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setSelectedLostReasonId(null);
                                      setOtherReasonText("");
                                    }
                                  }}
                                  sx={{
                                    backgroundColor:
                                      selectedLostReasonId === reason.id
                                        ? "action.selected"
                                        : "transparent",
                                    "&:hover": {
                                      backgroundColor: "action.hover",
                                    },
                                  }}
                                >
                                  <Box
                                    display="flex"
                                    alignItems="center"
                                    gap={1}
                                    width="100%"
                                  >
                                    <Typography>Other:</Typography>
                                    <TextField
                                      variant="standard"
                                      placeholder="Specify..."
                                      value={otherReasonText}
                                      onChange={(e) => {
                                        e.stopPropagation();
                                        setOtherReasonText(e.target.value);
                                      }}
                                      className="other-reason-input"
                                      onClick={(e) => e.stopPropagation()}
                                      onFocus={(e) => e.stopPropagation()}
                                      sx={{ flex: 1 }}
                                    />
                                  </Box>
                                </MenuItem>
                              ) : (
                                <MenuItem
                                  key={reason.id}
                                  value={reason.id}
                                  selected={selectedLostReasonId === reason.id}
                                  onClick={(e) => {
                                    if (selectedLostReasonId === reason.id) {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setSelectedLostReasonId(null);
                                      setOtherReasonText("");
                                    }
                                  }}
                                  sx={{
                                    backgroundColor:
                                      selectedLostReasonId === reason.id
                                        ? "action.selected"
                                        : "transparent",
                                    "&:hover": {
                                      backgroundColor: "action.hover",
                                    },
                                  }}
                                >
                                  {reason.reason}
                                </MenuItem>
                              )
                            )}

                            {selectedLostReasonId && (
                              <MenuItem
                                value=""
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setSelectedLostReasonId(null);
                                  setOtherReasonText("");
                                  setIsSelectingLostReason(false)
                                  setDropdownOpen(false);
                                }}
                                sx={{
                                  color: "error.main",
                                  fontStyle: "italic",
                                  borderTop: "1px solid",
                                  borderColor: "divider",
                                  mt: 1,
                                }}
                              >
                                Clear Selection
                              </MenuItem>
                            )}
                          </TextField>
                        </Tooltip>
                      </Box>

                      <Tooltip
                        title={
                          funnelStages.find(
                            (stage) => stage.id === leadDetails?.currentStageId
                          )?.name || ""
                        }
                        placement="top"
                        arrow
                        disableHoverListener={selectedLostReasonId !== null}
                        disableFocusListener={selectedLostReasonId !== null}
                        disableTouchListener={selectedLostReasonId !== null}
                      >
                        <TextField
                          select
                          label="Move to"
                          value={leadDetails?.currentStageId || ""}
                          onChange={(e) => {
                            const newStageId = Number(e.target.value);
                            setLeadDetails((prev) =>
                              prev
                                ? { ...prev, currentStageId: newStageId }
                                : prev
                            );
                          }}
                          size="small"
                          className="move-to-select"
                          disabled={selectedLostReasonId !== null}
                        >
                          {funnelStages
                            .filter((stage) => stage.isActive)
                            .sort((a, b) => a.position - b.position)
                            .map((stage) => (
                              <MenuItem key={stage.id} value={stage.id}>
                                {stage.name}
                              </MenuItem>
                            ))}
                        </TextField>
                      </Tooltip>
                    </>
                  ) : (
                    <Box
                      sx={{
                        textAlign: "center",
                        py: 2,
                        px: 1.5,
                        backgroundColor: "#e8f5e8",
                        borderRadius: 1.5,
                        border: "1px solid",
                        borderColor: "#4caf50",
                        maxWidth: "300px",
                        margin: "0 auto",
                      }}
                    >
                      <Typography
                        variant="body1"
                        fontWeight="600"
                        fontSize="0.9rem"
                        sx={{ color: "#2e7d32" }}
                      >
                        🎉Congratulations! On Getting a Lead🎉
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Box>
            </Box>
            <Divider
              orientation="vertical"
              flexItem
              className="divider"
              sx={{
                height: "30rem",
                width: "0.125rem",
                background:
                  "linear-gradient(to bottom, transparent, #ccc, transparent)",
              }}
            />

            <Box className="right-container">
              <Box className="checklist-container">
                <Box className="checklist-header">
                  <IconButton className="checklist-icon">
                    <CheckBoxOutlinedIcon />
                  </IconButton>
                  <Typography variant="body1" className="checklist-title">
                    Funnel Stage Checklist
                  </Typography>
                </Box>
                <Stack spacing={1} className="checklist-stack">
                  {funnelStageDetails?.checklists.map((item, idx) => (
                    <FormControlLabel
                      key={idx}
                      control={<Checkbox size="small" />}
                      label={<Typography variant="body2">{item}</Typography>}
                    />
                  ))}
                </Stack>
              </Box>

              <Box className="engagement-container">
                <Box className="engagement-header">
                  <img src={ReEngageIcon} />
                  <Typography variant="body1" className="engagement-title">
                    Engagement
                  </Typography>
                </Box>

                <Stack className="engagement-stack">
                  <Box className="comments-section">
                    <TextField
                      multiline
                      placeholder="Comments..."
                      minRows={5}
                      fullWidth
                      size="small"
                      value={comments}
                      onClick={() => setOpenCommentsPopup(true)}
                    />
                  </Box>

                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{
                      width: "1px",
                      height: "8.5rem",
                      background:
                        "linear-gradient(to bottom, transparent, #ccc, transparent)",
                    }}
                    className="divider"
                  />

                  <Stack className="details-section-stack">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        label="Date"
                        value={followUpDate}
                        sx={{ backgroundColor: "white" }}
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
                        sx={{ backgroundColor: "white" }}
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

                    <Box className="trial-class-toggle">
                      <Typography className="label">Trial Class</Typography>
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
                      />
                    </Box>
                  </Stack>
                </Stack>
              </Box>

              <Box className="goodies-container">
                <Box
                  display="flex"
                  alignItems="center"
                  mb={1}
                  className="goodies-header"
                >
                  <img src={GoodiesIcon} />
                  <Typography variant="body1" className="title">
                    Available Goodies
                  </Typography>
                </Box>

                <Stack spacing={0.5} component="ul" className="goody-list">
                  {goodies.map((item, idx) => (
                    <Typography key={idx} component="li">
                      {item.goodyName}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant="contained" onClick={handleSaveUpdates}>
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
            <Box className="dialog-title-container">
              <Typography variant="h6">Available Plans</Typography>

              <IconButton
                onClick={() => setShowPlanModal(false)}
                className="close-button"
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
                    className={`plan-card ${isSelected ? "selected" : ""}`}
                  >
                    <Stack spacing={1} className="plan-details">
                      <Typography variant="subtitle1">
                        {plan.planName}
                      </Typography>

                      <Stack>
                        <Typography variant="body2">Price</Typography>
                        <Typography variant="body2">
                          <span className="light-label">Duration: </span>
                          <span className="strong-label">
                            {plan.planDuration} Month
                            {plan.planDuration > 1 ? "s" : ""}
                          </span>
                        </Typography>
                      </Stack>

                      <Stack>
                        <Box>
                          <Typography variant="body2">
                            <span className="strikethrough">
                              ₹{plan.actualAmount}
                            </span>{" "}
                            <span className="strong-label">
                              ₹{plan.standardAmount}
                            </span>
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="body2">
                            <span className="light-label">Range: </span>
                            <span className="strong-label">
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
        setComment={setComments}
      />
    </Box>
  );
};

export default OnCallDetails;
