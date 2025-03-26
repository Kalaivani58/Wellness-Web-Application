import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  IconButton,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  MenuItem,
  Select,
  Slider,
  Typography,
  Box,
  InputLabel,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import dayjs from "dayjs";
import { apiGet, apiPost, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import "./LeadDetails.scss";

interface Lead {
  id: number;
  name: string;
  phoneNumber: string;
  whatsappNumber: string;
  appDownloaded: boolean;
  source: { id: number; name: string };
  currentStageId: number;
  isSalesWon: boolean;
  recentCallId: number;
  branchId: number;
  assignedTo?: number;
  followUp?: number | null;
  trialClass?: number | null;
}

interface FunnelStage {
  id: number;
  name: string;
  isActive: boolean;
  position: number;
  branchId: number;
  checklists: Checklist[];
}

interface Checklist {
  id: number;
  itemName: string;
}

interface Props {
  leadId: number | null;
  open: boolean;
  onClose: () => void;
}

const LeadDetails: React.FC<Props> = ({ leadId, open, onClose }) => {
  const [lead, setLead] = useState<Lead | null>(null);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const [branches, setBranches] = useState<
    { branch_id: number; name: string }[]
  >([]);
  const [sources, setSources] = useState<{ id: number; name: string }[]>([]);
  const [selectedStage, setSelectedStage] = useState<number | null>(null);
  const [nextFollowUp, setNextFollowUp] = useState<string>("");
  const [lostReason, setLostReason] = useState<string>("");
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
    if (leadId) {
      fetchLeadDetails(leadId);
      fetchFunnelStages();
      fetchBranches();
      fetchSources();
    }
  }, [leadId]);

  const fetchLeadDetails = (leadId: number) => {
    apiGet(`${API.GET_LEAD_DETAILS}/${leadId}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const leadDetails = response?.data?.lead;
          setLead(leadDetails);
        } else {
          showAlert(message, "error");
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while fetching funnel stages. Please try again.",
          "error"
        );
      });
  };

  const fetchFunnelStages = () => {
    const url = `${API.GET_FUNNEL_STAGES}`;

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

  const fetchSources = () => {
    apiGet(API.GET_LEAD_SOURCES)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setSources(response?.data?.lead_sources || []);
        } else {
          setSources([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setSources([]);
        showAlert(
          "Error occurred while fetching lead sources. Please try again.",
          "error"
        );
      });
  };

  const handleStageChange = (event: Event, newValue: number) => {
    if (!lead) return;

    const today = dayjs().startOf("day");
    const followUpDate = lead.followUp ? dayjs(lead.followUp) : null;

    if (followUpDate && followUpDate.isAfter(today) && newValue !== -1) {
      return;
    }

    setSelectedStage(newValue);
  };

  const handleUpdate = async () => {
    if (!lead) return;

    const payload = {
      name: lead.name,
      phoneNumber: lead.phoneNumber,
      whatsappNumber: lead.whatsappNumber,
      appDownloaded: lead.appDownloaded,
      source: lead.source,
      currentStageId: selectedStage,
      branchId: lead.branchId,
      followUp: nextFollowUp,
      lostReason: selectedStage === -1 ? lostReason : null,
    };

    try {
      const response = await apiPost(`/leads/update/${lead.id}`, payload);
      if (response.status.code === 1000) {
        onClose();
      }
    } catch (error) {
      console.error("Error updating lead", error);
    }
  };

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
        fullWidth
        maxWidth="sm"
        className="lead-details-dialog"
      >
        <DialogTitle className="lead-details-title">
          Lead Details
          <IconButton className="close-icon" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {lead && (
            <div className="lead-details-form">
              <TextField
                fullWidth
                label="Name"
                value={lead.name}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Phone Number"
                value={lead.phoneNumber}
                margin="normal"
              />
              <TextField
                fullWidth
                label="WhatsApp Number"
                value={lead.whatsappNumber}
                margin="normal"
              />
              <Box display="flex" alignItems="center" gap={2} margin="normal">
                <FormLabel sx={{ whiteSpace: "nowrap" }}>
                  App Downloaded
                </FormLabel>
                <RadioGroup
                  row
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  value={lead.appDownloaded.toString()}
                  onChange={(e) =>
                    setLead({
                      ...lead,
                      appDownloaded: e.target.value === "true",
                    })
                  }
                >
                  <FormControlLabel
                    value="true"
                    control={<Radio />}
                    label={<Typography variant="body2">Yes</Typography>}
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                  />
                  <FormControlLabel
                    value="false"
                    control={<Radio />}
                    label={<Typography variant="body2">No</Typography>}
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                  />
                </RadioGroup>
              </Box>

              <FormControl fullWidth>
                <InputLabel>Branch</InputLabel>
                <Select
                  value={lead.branchId || ""}
                  label="Branch"
                  onChange={(e) =>
                    setLead({ ...lead, branchId: Number(e.target.value) })
                  }
                >
                  {branches.map((branch) => (
                    <MenuItem key={branch.branch_id} value={branch.branch_id}>
                      {branch.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Source</InputLabel>
                <Select
                  value={lead.source?.id || ""}
                  label="Source"
                  onChange={(e) => {
                    const selectedSource = sources.find(
                      (src) => src.id === Number(e.target.value)
                    );
                    setLead({ ...lead, source: selectedSource || null });
                  }}
                >
                  {sources.map((source) => (
                    <MenuItem key={source.id} value={source.id}>
                      {source.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography>Current Stage</Typography>
              <Slider
               sx={{ width: "95%", margin: "auto", mb:"1rem" }}
                value={
                  selectedStage ??
                  (funnelStages.find(
                    (stage) => stage.id === lead.currentStageId
                  )?.position ||
                    0)
                }
                step={1}
                marks={funnelStages.map((stage) => ({
                  value: stage.position,
                  label: stage.name,
                }))}
                onChange={(_, newValue) => {
                  if (typeof newValue === "number") {
                    handleStageChange(_, newValue); 
                  }
                }}
                min={0}
                max={funnelStages.length}
              />

              {/* <TextField
                fullWidth
                label="Next Follow-Up Date"
                type="datetime-local"
                value={nextFollowUp}
                onChange={(e) => setNextFollowUp(e.target.value)}
                margin="normal"
              /> */}
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained" color="primary">
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeadDetails;
