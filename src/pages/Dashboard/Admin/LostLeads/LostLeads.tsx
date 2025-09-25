import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Typography,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  IconButton,
  InputAdornment,
  TextField,
  Pagination,
  Tooltip,
  Autocomplete,
  ListItemText,
} from "@mui/material";
import { WhatsApp, Close } from "@mui/icons-material";
import dayjs from "dayjs";
import { parseAndFormatUTCDateTime } from "../../../../utils/TimeUtils";
import PhoneIcon from "@mui/icons-material/Phone";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import MessageIcon from "@mui/icons-material/Message";
import "./LostLeads.scss";
import { apiGet, apiPost } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import { useUserContext } from "../../../../context/UserContext";
import { useDebounce } from "use-debounce";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import searchGif from "../../../../assets/media/gif/search.gif";
import ssLogoIcon from "../../../../assets/media/images/ss_logo.png";
import OnCallDetails from "./OnCallDetails/LostOnCallDetails";
import LostReasonCard from "./LostReasonCard/LostReasonCard";
import WinBackRateCard from "./WinBackRateCard/WinBackRateCard";
import LostCustomerCard from "./LostCustomerCard/LostCustomerCard";
import ReengagementCard from "./ReengagementCard/ReengagementCard";
import LostCustomerRepeatRateCard from "./LostCustomerRepeatRateCard/LostCustomerRepeatRateCard";

interface Branch {
  branch_id: number;
  name: string;
}

interface Entity {
  entity_id: number;
  entity_name: string;
}

interface SelectedFilters {
  entity: number | undefined;
  branch: number[];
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
  followUp: number;
  trialClass: boolean;
  lostStage?: string;
  lostReason: { id: number; reason: string } | null;
}

interface LeadResponse {
  total: number;
  page: number;
  pageSize: number;
  leads: Lead[];
  stageCounts: Record<number, number>;
}

interface FunnelStage {
  id: number;
  name: string;
  isActive: boolean;
  position: number;
  branchId: number;
  checklists: string[];
}

const LostLeadsManagement = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const [selectedLeadIdForActions, setSelectedLeadIdForActions] = useState<
    number | null
  >(null);
  const [isContactPopupOpen, setIsContactPopupOpen] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [totalLeads, setTotalLeads] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [refreshData, setRefreshData] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch] = useDebounce(searchQuery, 500);
  const isFirstRender = useRef(true);
  const { userRole } = useUserContext();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    entity: undefined,
    branch: [],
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

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchLeads({
      page: currentPage,
      searchQuery: debouncedSearch,
      branchId: selectedFilters.branch,
      entityId: selectedFilters.entity,
    });
  }, [debouncedSearch]);

  useEffect(() => {
    if (userRole === "superadmin") {
      fetchEntities();
      fetchBranches();
    } else if (userRole === "admin") {
      fetchBranches();
    }
  }, [userRole]);

  useEffect(() => {
    if (userRole === "superadmin") {
      if (selectedFilters.entity && selectedFilters.branch.length) {
        fetchFunnelStages();
        fetchLeads({});
      }
    } else {
      if (selectedFilters.branch.length) {
        fetchFunnelStages();
        fetchLeads({});
      }
    }
  }, [selectedFilters.entity, selectedFilters.branch, userRole]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    fetchLeads({
      page: newPage,
      searchQuery: debouncedSearch,
      branchId: selectedFilters.branch,
      entityId: selectedFilters.entity,
    });
  };

  const fetchLeads = ({
    page = 1,
    pageSize = 10,
    searchQuery,
    branchId = selectedFilters.branch,
    entityId = selectedFilters.entity,
  }: {
    page?: number;
    pageSize?: number;
    searchQuery?: string;
    branchId?: number[];
    entityId?: number;
  }) => {
    const requestBody = {
      page,
      pageSize,
      ...(searchQuery && { searchQuery }),
      ...(branchId && { branchId }),
      ...(entityId && { entityId }),
      isSalesWon: false,
    };

    apiPost(API.GET_LEADS, requestBody)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const data: LeadResponse = response?.data;
          setLeads(data?.leads || []);
          setTotalLeads(data?.total || 0);
        } else if (statusCode === 4002) {
          setLeads([]);
          setTotalLeads(0);
        } else {
          setLeads([]);
          setTotalLeads(0);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setLeads([]);
        setTotalLeads(0);
        showAlert(
          "Error occurred while fetching leads. Please try again.",
          "error"
        );
      });
  };

  const fetchFunnelStages = () => {
    const { entity, branch } = selectedFilters;
    const queryParams = new URLSearchParams();

    if (branch.length > 0) {
      branch.forEach((b) => queryParams.append("branchId", b.toString()));
    }

    if (entity) {
      queryParams.append("entityId", entity.toString());
    }

    const url = `${API.GET_FUNNEL_STAGES}?${queryParams.toString()}`;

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
          if (branchesList?.length) {
            setSelectedFilters((prev) => ({
              ...prev,
              branch: [branchesList[0].branch_id],
            }));
          }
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

  const fetchEntities = () => {
    const url = API.GET_ENTITIES;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const entitiesList = response?.data.entities;
          setEntities(entitiesList);
          if (entitiesList?.length) {
            setSelectedFilters((prev) => ({
              ...prev,
              entity: entitiesList[0].entity_id,
            }));
          }
        } else {
          setEntities([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setEntities([]);
        showAlert(
          "Error occurred while fetching active entities. Please try again.",
          "error"
        );
      });
  };

  const handleNewLeadCreate = () => {
    fetchFunnelStages();
    fetchEntities();
    fetchBranches();
    setSearchQuery("");
    fetchLeads({});
    setRefreshData(true);
  };

  const getStageName = (stageId: number): string => {
    const stage = funnelStages.find((stage) => stage.id === stageId);
    return stage ? stage.name : "Unknown Stage";
  };

  return (
    <Box className="lost-leads-management">
      {isAlertVisible && (
        <CustomAlert
          message={alertMessage}
          severity={alertSeverity}
          isVisible={isAlertVisible}
          onClose={() => setIsAlertVisible(false)}
        />
      )}

      <Box className="header">
        <Box>
          <Typography variant="h5" className="title">
            Lost Leads Management
          </Typography>
          <Typography variant="body2" className="date-display">
            {dayjs().format("MMMM, D")}
          </Typography>
        </Box>
        <Box className="filters">
          {userRole === "superadmin" && (
            <Box sx={{ width: "17rem" }}>
              <Autocomplete
                size="small"
                options={entities || []}
                getOptionLabel={(option) => option.entity_name || ""}
                value={
                  entities.find(
                    (entity) => entity.entity_id === selectedFilters.entity
                  ) || null
                }
                onChange={(event, newValue) =>
                  setSelectedFilters((prevFilters) => ({
                    ...prevFilters,
                    entity: newValue ? newValue.entity_id : undefined,
                  }))
                }
                renderOption={(props, option) => (
                  <MenuItem {...props} key={option.entity_id}>
                    <ListItemText primary={option.entity_name} />
                  </MenuItem>
                )}
                renderInput={(params) => (
                  <TextField {...params} label="Select Entity" />
                )}
              />
            </Box>
          )}

          {(userRole === "superadmin" || userRole === "admin") && (
            <Box sx={{ width: "17rem" }}>
              <Autocomplete
                size="small"
                fullWidth
                options={branches || []}
                getOptionLabel={(option) => option.name || ""}
                value={
                  branches.find((branch) =>
                    selectedFilters.branch.includes(branch.branch_id)
                  ) || null
                }
                onChange={(event, newValue) =>
                  setSelectedFilters((prevFilters) => ({
                    ...prevFilters,
                    branch: newValue ? [newValue.branch_id] : [],
                  }))
                }
                renderOption={(props, option) => (
                  <MenuItem {...props} key={option.branch_id}>
                    <ListItemText primary={option.name} />
                  </MenuItem>
                )}
                renderInput={(params) => (
                  <TextField {...params} label="Branch" />
                )}
              />
            </Box>
          )}
        </Box>
      </Box>

      <Box className="metrics-container">
        <Box className="metrics-row-one">
          <LostCustomerCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
          />

          <LostCustomerRepeatRateCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
          />

          <ReengagementCard />
        </Box>

        <Box className="metrics-row-two">
          <WinBackRateCard />

          <LostReasonCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
          />
        </Box>
      </Box>

      <Box className="main-container">
        <Box className="filter-container">
          <Box className="filters">
            <TextField
              variant="outlined"
              size="small"
              placeholder="Search lead..."
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <img
                        src={searchGif}
                        alt="search"
                        className="search-icon"
                      />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setSearchQuery("")}>
                        <Close />
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 1 },
                },
              }}
              className="search-bar"
            />
          </Box>
        </Box>

        <TableContainer className="table-container">
          <Table>
            <TableHead>
              <TableRow className="headers-row">
                <TableCell className="indicator-cell" />
                <TableCell className="indicator-cell" />
                <TableCell className="column-header">Source</TableCell>
                <TableCell className="column-header">Center</TableCell>
                <TableCell className="column-header">Lead</TableCell>
                <TableCell className="column-header">Follow-up</TableCell>
                <TableCell className="contact-cell">Contact</TableCell>
                <TableCell className="column-header">Lost Stage</TableCell>
                <TableCell className="column-header">Lost Reason</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {leads.length > 0 ? (
                leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell className="indicator-cell">
                      <Tooltip
                        placement="top"
                        title={
                          lead.appDownloaded
                            ? "App downloaded"
                            : "App not downloaded"
                        }
                        arrow
                      >
                        {lead.appDownloaded ? (
                          <WhatsApp sx={{ color: "green", fontSize: "1rem" }} />
                        ) : (
                          <img
                            src={ssLogoIcon}
                            alt="SS Logo"
                            className="ss-logo"
                          />
                        )}
                      </Tooltip>
                    </TableCell>
                    <TableCell className="indicator-cell">
                      <Tooltip
                        placement="top"
                        title={
                          lead.appDownloaded
                            ? "App downloaded"
                            : "App not downloaded"
                        }
                        arrow
                      >
                        {lead.appDownloaded ? (
                          <input type="radio" />
                        ) : (
                          <WhatsApp
                            sx={{
                              color: "green",
                              fontSize: "0.9rem",
                              margin: "3px 3px 0px 5px",
                            }}
                          />
                        )}
                      </Tooltip>
                    </TableCell>

                    <TableCell className="column-value">
                      {lead.source?.name}
                    </TableCell>

                    <TableCell className="column-value">
                      {branches.find(
                        (branch) => branch.branch_id === lead.branchId
                      )?.name || "N/A"}
                    </TableCell>

                    <TableCell className="column-value">{lead.name}</TableCell>

                    <TableCell className="column-value">
                      {lead.followUp && typeof lead.followUp === "number"
                        ? (() => {
                            const { date, time } = parseAndFormatUTCDateTime(
                              lead.followUp
                            );
                            const [hourStr, minute] = time.split(":");
                            let hour = parseInt(hourStr, 10);
                            const ampm = hour >= 12 ? "PM" : "AM";
                            hour = hour % 12 || 12;
                            const formattedHour = String(hour).padStart(2, "0");
                            return (
                              <>
                                {date}
                                <br />
                                {formattedHour}:{minute} {ampm}
                              </>
                            );
                          })()
                        : "N/A"}
                    </TableCell>

                    <TableCell
                      className="contact-cell"
                      sx={{ position: "relative" }}
                    >
                      <Box className="contact-wrapper">
                        <IconButton
                          className="contact-button"
                          onClick={() => {
                            if (selectedLeadIdForActions === lead.id) {
                              setSelectedLeadIdForActions(null);
                            } else {
                              setSelectedLeadIdForActions(lead.id);
                            }
                            setSelectedLeadId(lead.id);
                          }}
                          sx={{
                            backgroundColor: "red",
                            color: "#fff",
                            "&:hover": {
                              backgroundColor: "grey",
                            },
                          }}
                        >
                          <PhoneIcon className="contact-icon" />
                        </IconButton>

                        <Box
                          className="contact-actions"
                          sx={{
                            display:
                              selectedLeadIdForActions === lead.id
                                ? "flex"
                                : "none",
                          }}
                        >
                          <IconButton
                            size="small"
                            className="contact-action whatsapp"
                          >
                            <WhatsAppIcon className="action-icons" />
                          </IconButton>
                          <IconButton
                            size="small"
                            className="contact-action call"
                            onClick={() => setIsContactPopupOpen(true)}
                          >
                            <PhoneIcon className="action-icons" />
                          </IconButton>
                          <IconButton
                            size="small"
                            className="contact-action email"
                          >
                            <MailOutlineIcon className="action-icons" />
                          </IconButton>
                          <IconButton
                            size="small"
                            className="contact-action message"
                          >
                            <MessageIcon className="action-icons" />
                          </IconButton>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <span className="lost-stage-cell">
                        {getStageName(lead.currentStageId)}
                      </span>
                    </TableCell>

                    <TableCell className="column-value">
                      {lead.lostReason.reason || "Not specified"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    No leads found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Pagination
          variant="outlined"
          size="large"
          count={Math.ceil(totalLeads / pageSize)}
          page={currentPage}
          onChange={(_, newPage) => handlePageChange(newPage)}
          className="pagination"
          sx={{
            "& .MuiPaginationItem-page.Mui-selected": {
              borderColor: "#dc362e",
              color: "#dc362e",
              backgroundColor: "white",

              "&:hover": {
                color: "white",
                backgroundColor: "#dc362e",
              },
            },
            "& .MuiPaginationItem-previousNext": {
              borderColor: "white",
              "&:hover": {
                color: "#dc362e",
              },
            },
          }}
        />
      </Box>

      {isContactPopupOpen && (
        <OnCallDetails
          open={isContactPopupOpen}
          onClose={() => {
            setIsContactPopupOpen(false);
            setSelectedLeadIdForActions(null);
            setSelectedLeadId(null);
          }}
          leadId={selectedLeadId}
          onCreate={() => handleNewLeadCreate()}
        />
      )}
    </Box>
  );
};

export default LostLeadsManagement;
