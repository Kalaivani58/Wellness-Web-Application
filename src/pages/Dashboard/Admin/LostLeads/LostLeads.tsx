import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  Card,
  CardContent,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Paper,
  IconButton,
  InputAdornment,
  TextField,
  Button,
  FormControl,
  Pagination,
  Tooltip,
  CircularProgress,
  Autocomplete,
  ListItemText,
} from "@mui/material";
import { Phone, Close } from "@mui/icons-material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import CountUp from "react-countup";
import "./LostLeads.scss";
import { apiGet, apiPost } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import { useUserContext } from "../../../../context/UserContext";
import { useDebounce } from "use-debounce";
import CustomAlert from "../../../../components/Alert/CustomAlert";
// import { useNavigate } from "react-router-dom";
import searchGif from "../../../../assets/media/gif/search.gif";
// import { convertToTimestamp } from "../../../../utils/timeutils";
import LostReasonCard from "./LostReasonCard/LostReasonCard";
import WinBackRateCard from "./WinBackRateCard/WinBackRateCard";
import LostCustomerCard from "./LostCustomerCard/LostCustomerCard";
import ReengagementCard from "./ReengagementCard/ReengagementCard"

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

interface LostReason {
  id: number;
  reason: string;
  count: number;
}

interface ChartData {
  name: string;
  value: number;
  id: number;
}

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="tooltip-name">{payload[0].name}</p>
        <p className="tooltip-value">{`${payload[0].value} (${(
          (payload[0].value / payload[0].payload.total) *
          100
        ).toFixed(0)}%)`}</p>
      </div>
    );
  }
  return null;
};

const COLORS = ["#f8a0a0", "#f57c7c", "#dc362e"];

const LostLeadsManagement = () => {
  //   const [lostLeads, setLostLeads] = useState<LostLead[]>([]);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);

  const [totalLeads, setTotalLeads] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch] = useDebounce(searchQuery, 500);
  const isFirstRender = useRef(true);
  const { userRole } = useUserContext();
  // const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    entity: undefined,
    branch: [],
  });
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toLocaleString("default", { month: "long" })
  );
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear()
  );
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  //   const navigate = useNavigate();

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: currentYear - 2020 + 1 },
    (_, i) => 2020 + i
  );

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
    // fetchStatsData();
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

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setCurrentPage(value);
    fetchLeads({
      page: value,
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


  const handleReengage = (leadId: number) => {
    console.log("Reengaging lead with ID:", leadId);
  };

  const [recoveryData, setRecoveryData] = useState({
    totalConverted: 0,
    totalLost: 0,
    recoveryRatePercentage: 0,
  });

  const fetchRecoveryRate = () => {
    apiGet(API.GET_SUCCESS_RECOVERY_RATE)
      .then((response) => {
        const statusCode = response?.status?.code;

        if (statusCode === 1000) {
          setRecoveryData(response.data);
        } else {
          console.error("API error:", response?.status?.message);
        }
      })
      .catch((error) => {
        console.error("Error fetching recovery rate:", error);
      });
  };

  useEffect(() => {
    fetchRecoveryRate();
  }, []);

  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchLostReasons = () => {
    setIsLoading(true);

    apiGet(API.GET_LOST_REASONS_COUNT)
      .then((response) => {
        console.log("Lost Reasons API response:", response);

        const statusCode = response?.status?.code;

        if (statusCode === 1000) {
          const data = response.data.map((item: LostReason) => ({
            name: item.reason,
            value: item.count,
            id: item.id,
          }));

          setChartData(data);
        } else {
          console.error("API error:", response?.status?.message);
        }
      })
      .catch((error) => {
        console.error("Error fetching lost reasons:", error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchLostReasons();
  }, []);

  const total = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.value, 0);
  }, [chartData]);

  const [stageWiseLossData, setStageWiseLossData] = useState<any[]>([]);
  const [isLoadingStageData, setIsLoadingStageData] = useState<boolean>(false);

  const getMonthNumber = (monthName: string): number => {
    const monthNameToNumber: { [key: string]: number } = {
      January: 1,
      February: 2,
      March: 3,
      April: 4,
      May: 5,
      June: 6,
      July: 7,
      August: 8,
      September: 9,
      October: 10,
      November: 11,
      December: 12,
    };
    return monthNameToNumber[monthName] || 1;
  };

  const fetchStageWiseLossData = () => {
    setIsLoadingStageData(true);

    const selectedMonthNumber = getMonthNumber(selectedMonth);

    const url = API.GET_STAGE_WISE_LOSS(selectedMonthNumber, selectedYear);

    console.log("Fetching Stage-Wise Loss Data...");
    console.log("Selected Month Number:", selectedMonthNumber);
    console.log("Selected Year:", selectedYear);
    console.log("API URL:", url);

    apiGet(url)
      .then((response) => {
        console.log("Stage-wise loss API full response:", response);

        const statusCode = response?.status?.code;
        console.log("API Status Code:", statusCode);

        if (statusCode === 1000) {
          const rawData = response.data.stage_wise_loss || [];
          console.log("Raw Stage-Wise Loss Data:", rawData);

          const transformedData = rawData.map((item: any) => ({
            stage: item.stage_name,
            lost: item.lost,
            total: item.total,
            percentage:
              item.total > 0 ? Math.round((item.lost / item.total) * 100) : 0,
          }));

          console.log("Transformed Stage-Wise Loss Data:", transformedData);

          setStageWiseLossData(transformedData);
        } else {
          console.error("API error:", response?.status?.message);
        }
      })
      .catch((error) => {
        console.error("Error fetching stage-wise loss data:", error);
      })
      .finally(() => {
        setIsLoadingStageData(false);
      });
  };

  useEffect(() => {
    fetchStageWiseLossData();
  }, [selectedMonth, selectedYear]);

  const getStageName = (stageId: number): string => {
    const stage = funnelStages.find((stage) => stage.id === stageId);
    return stage ? stage.name : "Unknown Stage";
  };

  const mockReengagementAttempts = [
    { name: "WhatsApp", value: 7 },
    { name: "Email", value: 2 },
    { name: "Call", value: 5 },
  ];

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
        <Typography variant="h5" className="title">
          Lost Leads Management
        </Typography>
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
        <Box
          className="metrics-row-one"
        >
          <LostCustomerCard />

          <LostCustomerCard />


          <ReengagementCard />

        </Box>


        <Box
          className="metrics-row-two"
        >
          <WinBackRateCard />

          <LostReasonCard />
        </Box>
      </Box>

      <Box mt={4} />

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
                  <img src={searchGif} alt="search" className="search-icon" />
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

      <TableContainer component={Paper} className="table-container">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Source</TableCell>
              <TableCell>Center</TableCell>
              <TableCell>Lead</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Lost Stage</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.length > 0 ? (
              leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>{lead.source?.name || "N/A"}</TableCell>
                  <TableCell>
                    {branches.find(
                      (branch) => branch.branch_id === lead.branchId
                    )?.name || "N/A"}
                  </TableCell>
                  {/* <TableCell>{lead.name}</TableCell> */}
                  <TableCell>
                    <Box className="lead-name-cell">
                      <Tooltip
                        placement="top"
                        title={
                          lead.appDownloaded
                            ? "App downloaded"
                            : "App not downloaded"
                        }
                        arrow
                      >
                        <Box
                          component="span"
                          sx={{
                            backgroundColor: lead.appDownloaded
                              ? "green"
                              : "red",
                          }}
                          className="app-status-indicator"
                        />
                      </Tooltip>
                      <Box component="span" className="lead-name">
                        {lead.name}
                      </Box>
                    </Box>
                  </TableCell>
                  {/* <TableCell>
                    <Box className="app-status">
                      <CheckCircleOutline
                        color={lead.appDownloaded ? "primary" : "disabled"}
                        fontSize="small"
                      />
                    </Box>
                  </TableCell> */}
                  <TableCell>
                    <Tooltip title={lead.phoneNumber}>
                      <IconButton size="small" className="contact-button">
                        <Phone fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="lost-stage">
                    {getStageName(lead.currentStageId)}
                  </TableCell>
                  <TableCell className="reason">
                    {lead.lostReason.reason || "Not specified"}
                  </TableCell>
                  <TableCell>
                    <Button
                      className="reengage-button"
                      onClick={() => handleReengage(lead.id)}
                    >
                      ReEngage
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No lost leads found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {totalLeads > 0 && (
        <Box display="flex" justifyContent="center" mt={3}>
          <Pagination
            count={Math.ceil(totalLeads / pageSize)}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
          />
        </Box>
      )}
    </Box>
  );
};

export default LostLeadsManagement;
