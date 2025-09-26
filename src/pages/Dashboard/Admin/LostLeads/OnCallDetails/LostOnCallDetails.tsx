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
  Divider,
  Table,
  TableBody,
  TableRow,
  TableCell,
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
import "./LostOnCallDetails.scss";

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

const OnCallDetails: React.FC<OnCallDetailsProps> = ({
  open,
  onClose,
  leadId,
  onCreate,
}) => {
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [plans, setPlans] = useState<PlanDetails[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<PlanDetails | null>(null);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const [funnelStageDetails, setFunnelStageDetails] =
    useState<FunnelStage | null>(null);
  const [goodies, setGoodies] = useState<Goody[]>([]);
  const [leadDetails, setLeadDetails] = useState<Lead | null>(null);
  const [offerDiscussed, setOfferDiscussed] = useState<OfferDiscussed | null>(
    null
  );
  const [followUpDate, setFollowUpDate] = useState<Dayjs | null>(dayjs());
  const [followUpTime, setFollowUpTime] = useState<Dayjs | null>(dayjs());

  const specialDiscount = 5;

  const [isOfferAccepted, setIsOfferAccepted] = useState(false);
  const [isReEngaged, setIsReEngaged] = useState(false);
  const [comments, setComments] = useState("");
  const [openCommentsPopup, setOpenCommentsPopup] = useState(false);

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
  const [selectedAction, setSelectedAction] = useState<
    "reEngage" | "lostForever" | "acceptOffer" | null
  >(null);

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
          const activeGoodies = data.data.goodies.filter(
            (goodie: Goody) => goodie.isActive
          );
          setGoodies(activeGoodies);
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
  const handleOfferAcceptedClick = () => {
    handleOfferAccepted();
    setSelectedAction("acceptOffer");
  };

  const handleReEngageClick = () => {
    if (selectedAction === "reEngage") {
      setSelectedAction(null);
      setIsReEngaged(false);
    } else {
      setSelectedAction("reEngage");
      setIsReEngaged(true);
    }
  };

  const handleLostForeverClick = () => {
    if (selectedAction === "lostForever") {
      setSelectedAction(null);
    } else {
      setSelectedAction("lostForever");
    }
  };

  const handleCreateDiscussedDetails = () => {
    if (!selectedPlan) return;

    const payload = {
      leadId: leadId,
      stageId: leadDetails?.currentStageId,
      disscussedPlanId: selectedPlan.id,
      actualAmount: selectedPlan.actualAmount,
      standardAmount: selectedPlan.standardAmount,
      disscussedAmount:
        selectedPlan.standardAmount -
        selectedPlan.standardAmount * (specialDiscount / 100),
      offerStatus: isOfferAccepted ? "Accepted" : "Discussed",
      offerType: "Special",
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

  const handleUpdateLead = (lostCategory?: number) => {
    if (!leadDetails) return;

    const considerationIndex = funnelStages.findIndex(
      (stage) => stage.name.toLowerCase() === "consideration"
    );

    let currentStageId = leadDetails.currentStageId;

    if (isReEngaged && considerationIndex !== -1) {
      const considerationStage = funnelStages[considerationIndex];

      if (considerationStage.isActive) {
        currentStageId = considerationStage.id;
      } else {
        const nextActiveStage = funnelStages
          .slice(considerationIndex + 1)
          .find((stage) => stage.isActive);

        if (nextActiveStage) {
          currentStageId = nextActiveStage.id;
        }
      }
    }

    const updatedLeadDetails: Lead = {
      ...leadDetails,
      isSalesWon: isReEngaged ? null : false,

      followUp: convertToTimestamp(
        followUpDate,
        followUpTime?.format("h:mm A") ?? dayjs().format("h:mm A")
      ),
      lostCategory: lostCategory || null,
      currentStageId: isReEngaged ? currentStageId : leadDetails.currentStageId,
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
    if (selectedAction === "lostForever") {
      handleUpdateLead(4);
    } else if (selectedAction === "reEngage") {
      handleUpdateLead();
    } else if (selectedAction === "acceptOffer") {
      handleUpdateLead();
      handleCreateDiscussedDetails();
    } else {
      handleUpdateLead();
      if (selectedPlan) {
        handleCreateDiscussedDetails();
      }
    }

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
          <IconButton onClick={onClose} className="close-icon">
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
                  Lost Stage - {funnelStageDetails?.name}
                </Typography>
              </Box>
              <Box className="pricing-details-container">
                <Box className="previously-discussed-plan">
                  <Box className="previously-discussed-plan-header">
                    <Typography variant="body1" fontWeight="bold">
                      Pricing Details
                    </Typography>
                    {selectedAction === null && (
                      <Button
                        variant="contained"
                        size="small"
                        className="select-plan-button"
                        onClick={() => setShowPlanModal(true)}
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
                        <TableRow>
                          <TableCell className="row-label">Duration</TableCell>
                          <TableCell>:</TableCell>
                          <TableCell className="row-value">
                            {selectedPlan?.planDuration ?? 0}{" "}

                            {(selectedPlan?.planDuration ?? 0) > 1 ? "Months" : "Month"}
                          </TableCell>
                        </TableRow>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">
                          Actual Price
                        </TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          ₹ {selectedPlan?.actualAmount ?? 0}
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
                          ₹ {selectedPlan?.standardAmount ?? 0}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">
                          Special discount
                        </TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          {specialDiscount ?? "0"} %
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="row-label">
                          Special Price
                        </TableCell>
                        <TableCell>:</TableCell>
                        <TableCell className="row-value">
                          {[
                            "₹ ",
                            (selectedPlan?.standardAmount ?? 0) -
                            (selectedPlan?.standardAmount ?? 0) *
                            (specialDiscount / 100),
                          ]}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </Box>

                <Divider
                  orientation="horizontal"
                  flexItem
                  className="divider"
                  sx={{
                    height: "0.063rem",
                    width: "100%",
                    mt: "2rem",
                    mb: "2rem",
                    background:
                      "linear-gradient(to right, transparent, #ccc, transparent)",
                  }}
                />
                <Stack className="action-stack">
                  <>
                    <Button
                      variant="outlined"
                      onClick={handleReEngageClick}
                      className={
                        selectedAction === "reEngage" ? "selected-button" : ""
                      }
                      disabled={
                        selectedAction !== null && selectedAction !== "reEngage"
                      }
                    >
                      {selectedAction === "reEngage" && (
                        <span className="tick-icon">✓</span>
                      )}
                      {selectedAction === "reEngage"
                        ? "Re-Engaged"
                        : "Re-Engage"}
                    </Button>

                    <Button
                      variant="outlined"
                      onClick={handleLostForeverClick}
                      className={
                        selectedAction === "lostForever"
                          ? "selected-button"
                          : ""
                      }
                      disabled={
                        selectedAction !== null &&
                        selectedAction !== "lostForever"
                      }
                    >
                      {selectedAction === "lostForever" && (
                        <span className="tick-icon">✓</span>
                      )}
                      Lost Forever
                    </Button>

                    <Button
                      variant="contained"
                      onClick={() => {
                        if (selectedAction === "acceptOffer") {
                          setSelectedAction(null);
                          setIsOfferAccepted(false);
                          setLeadDetails((prev) => {
                            if (!prev) return prev;
                            return {
                              ...prev,
                              isSalesWon: null,
                            };
                          });
                        } else {
                          handleOfferAcceptedClick();
                        }
                      }}
                      className={
                        selectedAction === "acceptOffer"
                          ? "selected-button"
                          : ""
                      }
                      disabled={
                        selectedAction !== null &&
                        selectedAction !== "acceptOffer"
                      }
                    >
                      {selectedAction === "acceptOffer" && (
                        <span className="tick-icon">✓</span>
                      )}
                      {selectedAction === "acceptOffer"
                        ? "Offer Accepted"
                        : "Accept Offer"}
                    </Button>
                  </>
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
                    Re-Engagement Checklist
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
                      sx={{ fontWeight: 600, fontSize: "0.75rem" }}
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
                        className="date-picker"
                        label="Date"
                        value={followUpDate}
                        onChange={(newValue) => {
                          if (dayjs.isDayjs(newValue) && newValue.isValid()) {
                            setFollowUpDate(newValue);
                          } else if (newValue === null) {
                            setFollowUpDate(null);
                          }
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            sx={{ backgroundColor: "#fff" }}
                            size="small"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            InputProps={{
                              ...params.InputProps,
                              inputComponent: CustomInputComponent,
                            }}
                          />
                        )}
                      />
                    </LocalizationProvider>

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <TimePicker
                        className="time-picker"
                        label="Follow Up Time"
                        value={followUpTime}
                        onChange={(newValue) => {
                          if (dayjs.isDayjs(newValue) && newValue.isValid()) {
                            setFollowUpTime(newValue);
                          } else if (newValue === null) {
                            setFollowUpTime(null);
                          }
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            sx={{ backgroundColor: "#fff" }}
                            size="small"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                          />
                        )}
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