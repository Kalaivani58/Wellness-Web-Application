import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  InputAdornment,
  Pagination,
  MenuItem,
  Autocomplete,
  Checkbox,
  ListItemText,
  LinearProgress,
  Chip,
} from "@mui/material";
import {
  Add,
  Phone,
  Close,
  EqualizerOutlined,
  WhatsApp,
} from "@mui/icons-material";
import "./PrePaymentMembers.scss";
import searchGif from "../../../../assets/media/gif/search.gif";
import waveGif from "../../../../assets/media/gif/wave.gif";
import AddNewLead from "../AddNewLead/AddNewLead";
import { apiGet, apiPost } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { useUserContext } from "../../../../context/UserContext";
import { useDebounce } from "use-debounce";
import FunnelStagesAnalytics from "../FunnelStagesAnalytics/FunnelStagesAnalytics";
import ContactPopup from "../ContactPopup/ContactPopup";
import { parseAndFormatUTCDateTime } from "../../../../utils/TimeUtils";
import { useNavigate } from "react-router-dom";
import PhoneIcon from "@mui/icons-material/Phone";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import MessageIcon from "@mui/icons-material/Message";
import OnCallDetails from "../OnCallDetails/OnCallDetails";
import TotalLostCustomersCard from "./TotalCustomersCard";
import TotalLeadsSummaryCard from "./TotalLeadsSummaryCard";
import ConversionRateCard from "./ConversionRateCard";
import CallMetricsCard from "./CallMetricsCard";
import MonthlyTargetPerformanceCard from "./MonthlyTargetPerformanceCard";

interface FunnelStage {
  id: number;
  name: string;
  isActive: boolean;
  position: number;
  branchId: number;
  checklists: string[];
}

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
  funnelStage: number[];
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
}

interface LeadResponse {
  total: number;
  page: number;
  pageSize: number;
  leads: Lead[];
  stageCounts: Record<number, number>;
}

interface StatsData {
  lead_to_sale_conversion: number;
  stage_drop_off: {
    [stageId: string]: number;
  };
  overall_dropoff: number;
}

interface LeadSummaryData {
  previousMonthLeads: number;
  currentMonth: {
    newLeads: number;
    lostLeads: number;
    totalLeads: number;
    dailySummary: Record<string, { new: number; lost: number }>;
  };
}

const PrepaymentManagement = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalLeads, setTotalLeads] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch] = useDebounce(searchQuery, 500);
  const isFirstRender = useRef(true);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const { userRole } = useUserContext();
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [isAddNewLeadOpen, setIsAddNewLeadOpen] = useState(false);
  const [isFunnelStagesAnalyticsOpen, setIsFunnelStagesAnalyticsOpen] =
    useState(false);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    entity: undefined,
    branch: [],
    funnelStage: [],
  });
  const [stageCounts, setStageCounts] = useState<Record<number, number>>({});
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [isContactPopupOpen, setIsContactPopupOpen] = useState(false);
  const [selectedLeadIdForActions, setSelectedLeadIdForActions] = useState<
    number | null
  >(null);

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
      currentStageId: selectedFilters.funnelStage,
    });
  }, [debouncedSearch]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    fetchLeads({
      page: newPage,
      searchQuery: debouncedSearch,
      branchId: selectedFilters.branch,
      entityId: selectedFilters.entity,
      currentStageId: selectedFilters.funnelStage,
    });
  };

  useEffect(() => {
    if (userRole === "superadmin") {
      fetchEntities();
      fetchBranches();
    } else if (userRole === "admin") {
      fetchBranches();
    }
    fetchStatsData();
  }, []);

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

  const fetchLeads = ({
    page = 1,
    pageSize = 10,
    searchQuery,
    branchId = selectedFilters.branch,
    entityId = selectedFilters.entity,
    currentStageId,
  }: {
    page?: number;
    pageSize?: number;
    searchQuery?: string;
    branchId?: number[];
    entityId?: number;
    currentStageId?: number[];
  }) => {
    const requestBody = {
      page,
      pageSize,
      ...(searchQuery && { searchQuery }),
      ...(branchId && { branchId }),
      ...(entityId && { entityId }),
      ...(currentStageId && { currentStageId }),
    };

    apiPost(API.GET_LEADS, requestBody)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const data: LeadResponse = response?.data;
          setLeads(data?.leads || []);
          setTotalLeads(data?.total || 0);
          setStageCounts(data?.stageCounts || {});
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
  };

  const handleOpenPopup = () => {
    setIsAddNewLeadOpen(true);
  };

  const fetchStatsData = () => {
    const url = API.GET_CRM_STATS;

    apiGet(url)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const statsData = response?.data?.stats;
          setStatsData(statsData);
        } else {
          setStatsData(null);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setStatsData(null);
        showAlert(
          "Error occurred while fetching CRM stats. Please try again.",
          "error"
        );
      });
  };

  const metrics = [
    {
      title: "Lead to sale conversion",
      value: statsData?.lead_to_sale_conversion,
      color: "red",
    },
    {
      title: "Drop off score",
      value: statsData?.overall_dropoff,
      color: "pink",
      route: "/dashboard/admin-dashboard/lost-leads",
    },
    { title: "Call efficiency score", value: 12, color: "green" },
  ];

  const [leadSummaryData, setLeadSummaryData] = useState(null);
  const [lostCustomersData, setLostCustomersData] = useState(null);
  const [callMetricsData, setCallMetricsData] = useState(null);
  const [monthlyTargetData, setMonthlyTargetData] = useState(null);
  const [conversionRateData, setConversionRateData] = useState(null);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(true);

  // Add this function to fetch all metrics data:
  const fetchMetricsData = async () => {
    setIsLoadingMetrics(true);

    try {
      // Fetch lead summary data
      const leadSummaryResponse = await apiGet(API.GET_LEAD_SUMMARY_API);
      if (leadSummaryResponse?.status?.code === 1000) {
        setLeadSummaryData(leadSummaryResponse.data);
      }

      // Fetch conversion rate data
      const conversionRateResponse = await apiGet(API.GET_CONVERSION_RATE_API);
      if (conversionRateResponse?.status?.code === 1000) {
        setConversionRateData(conversionRateResponse.data);
      }
    } catch (error) {
      console.error("Error fetching metrics data:", error);
      // You can set fallback data here if needed
    } finally {
      setIsLoadingMetrics(false);
    }
  };

  const navigate = useNavigate();

  return (
    <Box className="prepayment-management">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="header">
        <Typography variant="h5">Pre-payment members</Typography>

        <Box className="branches-filter">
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
                sx={{ backgroundColor: "white" }}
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

          <Tooltip title="Analytics" arrow placement="top">
            <IconButton onClick={() => setIsFunnelStagesAnalyticsOpen(true)}>
              <EqualizerOutlined className="analytics-icon" />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            endIcon={<Add />}
            onClick={handleOpenPopup}
            className="add-lead-button"
          >
            Add Lead
          </Button>
        </Box>
      </Box>

      {/*Metrics Start*/}

      <Box className="metrics-charts-container">
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 2,
            width: "100%",
            height: "230px",
            marginBottom: 2,
            "& > *": {
              flex: "1 1 calc(33.333% - 16px)",
              minWidth: 0,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            },
          }}
        >
          <TotalLostCustomersCard
            totalLost={lostCustomersData?.total || 0}
            isLoading={isLoadingMetrics}
          />

          <TotalLeadsSummaryCard
            previousMonth={leadSummaryData?.previousMonthLeads || 0}
            currentMonth={leadSummaryData?.currentMonth?.totalLeads || 0}
            newLeads={leadSummaryData?.currentMonth?.newLeads || 0}
            newLeadsPercentage={
              leadSummaryData?.currentMonth?.newLeadsPercentage || 1
            }
            lostLeadsPercentage={
              leadSummaryData?.currentMonth?.lostLeadsPercentage || 0
            }
            dailyData={leadSummaryData?.currentMonth?.dailyData || []}
            isLoading={isLoadingMetrics}
          />

          <ConversionRateCard
            totalTarget={conversionRateData?.conversionTarget || 0}
            achievedAmount={conversionRateData?.conversionAchieved || 0}
            dailyTarget={conversionRateData?.conversionDailyTarget || 0}
            chartData={conversionRateData?.conversionChartData || []}
            isLoading={isLoadingMetrics}
          />
        </Box>

        <Box
          sx={{
            display: "flex",
            width: "100%",
            height: "450px",
            gap: 2,
            mb: 4,
            alignItems: "flex-start",
            "& > *:first-of-type": {
              flex: 1,
              height: "100%",
            },
            "& > *:last-of-type": {
              flexShrink: 0,
              flexGrow: 0,
              flexBasis: "550px",
              height: "100%",
            },
          }}
        >
          <CallMetricsCard
            title="Total calls per Month"
            subtitle="Overall Call Adherence 60%"
            chartData={callMetricsData?.chartData || []}
            engagementMetrics={callMetricsData?.engagementMetrics || {}}
            isLoading={isLoadingMetrics}
          />

          <MonthlyTargetPerformanceCard
            totalTarget={monthlyTargetData?.totalTarget || "0"}
            deadline={monthlyTargetData?.deadline || "N/A"}
            balance={monthlyTargetData?.balance || "0%"}
            achieved={monthlyTargetData?.achieved || "0%"}
            isLoading={isLoadingMetrics}
          />
        </Box>
      </Box>

      {/*Metrics End*/}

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

            <Box sx={{ width: "14rem" }}>
              <Autocomplete
                size="small"
                multiple
                fullWidth
                options={funnelStages.filter((stage) => stage.isActive)}
                getOptionLabel={(option) => option.name || ""}
                value={funnelStages.filter(
                  (stage) =>
                    selectedFilters.funnelStage.includes(stage.id) &&
                    stage.isActive
                )}
                onChange={(event, newValue) => {
                  setSelectedFilters((prevFilters) => ({
                    ...prevFilters,
                    funnelStage: newValue.map((stage) => stage.id),
                  }));
                  fetchLeads({
                    currentStageId: newValue.map((stage) => stage.id),
                  });
                }}
                disableCloseOnSelect
                renderOption={(props, option, { selected }) => (
                  <MenuItem {...props} key={option.id}>
                    <Checkbox checked={selected} />
                    <ListItemText primary={option.name} />
                  </MenuItem>
                )}
                renderInput={(params) => (
                  <TextField {...params} label="Funnel Stages" />
                )}
              />
            </Box>
          </Box>
        </Box>

        <TableContainer className="table-container">
          <Table>
            <TableHead>
              <TableRow className="headers-row">
                <TableCell className="indicator-cell" />
                <TableCell className="indicator-cell" />
                <TableCell>Source</TableCell>
                <TableCell>Center</TableCell>
                <TableCell>Lead</TableCell>
                <TableCell>Follow-up</TableCell>
                <TableCell className="contact-cell">Contact</TableCell>
                {funnelStages
                  .filter((stage) => stage.isActive)
                  .map((stage) => (
                    <TableCell key={stage.id}>
                      <Box className="stage-cell-box">
                        <Typography
                          variant="body2"
                          fontWeight={500}
                          sx={{ mb: 0.5 }}
                        >
                          {stage.name}
                        </Typography>
                        <Typography variant="caption" fontWeight={500}>
                          ({String(stageCounts[stage.id] || 0).padStart(2, "0")}
                          )
                        </Typography>
                      </Box>
                    </TableCell>
                  ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {leads.length > 0 ? (
                leads.map((lead) => {
                  const currentStage = funnelStages.find(
                    (stage) => stage.id === lead.currentStageId
                  );
                  const currentPosition = currentStage
                    ? currentStage.position
                    : 0;

                  return (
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
                            <WhatsApp
                              sx={{ color: "green", fontSize: "1rem" }}
                            />
                          ) : (
                            <input type="radio" />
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

                      <TableCell>{lead.source?.name}</TableCell>

                      <TableCell>
                        {branches.find(
                          (branch) => branch.branch_id === lead.branchId
                        )?.name || "N/A"}
                      </TableCell>

                      <TableCell>{lead.name}</TableCell>

                      <TableCell>
                        {lead.followUp && typeof lead.followUp === "number"
                          ? (() => {
                              const { date, time } = parseAndFormatUTCDateTime(
                                lead.followUp
                              );
                              const [hourStr, minute] = time.split(":");
                              let hour = parseInt(hourStr, 10);
                              const ampm = hour >= 12 ? "PM" : "AM";
                              hour = hour % 12 || 12;
                              const formattedHour = String(hour).padStart(
                                2,
                                "0"
                              );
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

                      {funnelStages
                        .filter((stage) => stage.isActive)
                        .map((stage, index, arr) => {
                          const position = stage.position;
                          const isCurrent = position === currentPosition;
                          const isCompleted = position < currentPosition;

                          return (
                            <TableCell
                              key={stage.id}
                              className="funnel-stage-cell"
                            >
                              <Box className="progress-container">
                                {index !== 0 && (
                                  <Box
                                    className={`progress-line left ${
                                      isCompleted ? "active" : ""
                                    }`}
                                  />
                                )}

                                <Box
                                  className={`progress-dot-outer ${
                                    isCompleted || isCurrent ? "active" : ""
                                  }`}
                                >
                                  {isCurrent && (
                                    <Box className="progress-dot-inner" />
                                  )}
                                </Box>

                                {index !== arr.length - 1 && (
                                  <Box
                                    className={`progress-line right ${
                                      isCompleted || isCurrent ? "active" : ""
                                    }`}
                                  />
                                )}
                              </Box>
                            </TableCell>
                          );
                        })}
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={12} align="center">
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

      {isAddNewLeadOpen && (
        <AddNewLead
          open={isAddNewLeadOpen}
          onClose={() => setIsAddNewLeadOpen(false)}
          onCreate={() => handleNewLeadCreate()}
          funnelStageId={
            funnelStages.find((stage) => stage.isActive)?.id || null
          }
        />
      )}

      {isFunnelStagesAnalyticsOpen && (
        <FunnelStagesAnalytics
          open={isFunnelStagesAnalyticsOpen}
          onClose={() => setIsFunnelStagesAnalyticsOpen(false)}
        />
      )}

      {isContactPopupOpen && (
        <OnCallDetails
          open={isContactPopupOpen}
          onClose={() => {
            setIsContactPopupOpen(false);
            setSelectedLeadId(null);
          }}
          leadId={selectedLeadId}
          onCreate={() => handleNewLeadCreate()}
        />
      )}
    </Box>
  );
};

export default PrepaymentManagement;
