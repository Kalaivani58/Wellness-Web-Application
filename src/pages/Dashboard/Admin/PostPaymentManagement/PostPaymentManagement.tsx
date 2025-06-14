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
  Tooltip,
  InputAdornment,
  Pagination,
  MenuItem,
  Autocomplete,
  Checkbox,
  ListItemText,
} from "@mui/material";
import { Add, Close, EqualizerOutlined, WhatsApp } from "@mui/icons-material";
import dayjs from "dayjs";
import "./PostPaymentManagement.scss";
import searchGif from "../../../../assets/media/gif/search.gif";
import AddNewLead from "../AddNewLead/AddNewLead";
import { apiGet, apiPost } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { useUserContext } from "../../../../context/UserContext";
import { useDebounce } from "use-debounce";
import FunnelStagesAnalytics from "../FunnelStagesAnalytics/FunnelStagesAnalytics";
import { parseAndFormatUTCDateTime } from "../../../../utils/TimeUtils";
import PhoneIcon from "@mui/icons-material/Phone";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import MessageIcon from "@mui/icons-material/Message";
import OnCallDetails from "./OnCallDetails/OnCallDetails";
import AttendanceDistributionCard from "./AttendanceDistributionCard/AttendanceDistributionCard";
import ActiveIndexCard from "./ActiveIndexCard/ActiveIndexCard";
import TotalLeadsSummaryCard from "./AttendanceDistributionCard/AttendanceDistributionCard";
import ConversionRateCard from "./EngagementMetricsCard/EngagementMetricsCard";
import PersonalTrainingMetricsCard from "./PersonalTrainingMetricsCard/PersonalTrainingMetricsCard";
import AttendanceOverviewCard from "./AttendanceOverviewCard/AttendanceOverviewCard";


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

interface Customer {
  id: number;
  name: string;
  phoneNumber: string;
  whatsappNumber: string;
  email?: string;
  membershipType: string;
  membershipStatus: 'active' | 'expired' | 'suspended' | 'cancelled';
  paymentDate: number;
  expiryDate: number;
  source: { id: number; name: string } | null;
  currentStageId: number;
  recentCallId?: number;
  branchId: number;
  assignedTo?: number;
  followUp: number;
  renewalStatus: 'due' | 'overdue' | 'completed' | 'not_applicable';
  totalAmount: number;
  pendingAmount: number;
  lastPaymentDate?: number;
}

interface CustomerResponse {
  total: number;
  page: number;
  pageSize: number;
  customers: Customer[];
  stageCounts: Record<number, number>;
}

const PostPaymentManagement = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [totalCustomers, setTotalCustomers] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [refreshData, setRefreshData] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch] = useDebounce(searchQuery, 500);
  const isFirstRender = useRef(true);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const { userRole } = useUserContext();
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [isAddNewLeadOpen, setIsAddNewLeadOpen] = useState(false);
  const [isFunnelStagesAnalyticsOpen, setIsFunnelStagesAnalyticsOpen] =
    useState(false);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    entity: undefined,
    branch: [],
    funnelStage: [],
  });
  const [stageCounts, setStageCounts] = useState<Record<number, number>>({});
  const [branches, setBranches] = useState<Branch[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [isContactPopupOpen, setIsContactPopupOpen] = useState(false);
  const [selectedCustomerIdForActions, setSelectedCustomerIdForActions] = useState<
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
    fetchCustomers({
      page: currentPage,
      searchQuery: debouncedSearch,
      branchId: selectedFilters.branch,
      entityId: selectedFilters.entity,
      currentStageId: selectedFilters.funnelStage,
    });
  }, [debouncedSearch]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    fetchCustomers({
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
  }, []);

  useEffect(() => {
    if (userRole === "superadmin") {
      if (selectedFilters.entity && selectedFilters.branch.length) {
        fetchFunnelStages();
        fetchCustomers({});
      }
    } else {
      if (selectedFilters.branch.length) {
        fetchFunnelStages();
        fetchCustomers({});
      }
    }
  }, [selectedFilters.entity, selectedFilters.branch, userRole]);

  const fetchCustomers = ({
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
      
      paymentStatus: 'paid',
    };

   
    apiPost(API.GET_POST_PAYMENT_CUSTOMERS, requestBody)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const data: CustomerResponse = response?.data;
          setCustomers(data?.customers || []);
          setTotalCustomers(data?.total || 0);
          setStageCounts(data?.stageCounts || {});
        } else if (statusCode === 4002) {
          setCustomers([]);
          setTotalCustomers(0);
        } else {
          setCustomers([]);
          setTotalCustomers(0);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setCustomers([]);
        setTotalCustomers(0);
        showAlert(
          "Error occurred while fetching customers. Please try again.",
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

    
    const url = `${API.GET_POST_PAYMENT_FUNNEL_STAGES}?${queryParams.toString()}`;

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
          "Error occurred while fetching post-payment stages. Please try again.",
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

  const handleNewCustomerCreate = () => {
    fetchFunnelStages();
    fetchEntities();
    fetchBranches();
    setSearchQuery("");
    fetchCustomers({});
    setRefreshData(true);
  };

  const handleOpenPopup = () => {
    setIsAddNewLeadOpen(true);
  };

  const getMembershipStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#4caf50';
      case 'expired':
        return '#ff9800';
      case 'suspended':
        return '#f44336';
      case 'cancelled':
        return '#9e9e9e';
      default:
        return '#757575';
    }
  };

  const getRenewalStatusColor = (status: string) => {
    switch (status) {
      case 'due':
        return '#ff9800';
      case 'overdue':
        return '#f44336';
      case 'completed':
        return '#4caf50';
      default:
        return '#757575';
    }
  };

  return (
    <Box className="post-payment-management">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="header">
        <Box>
          <Typography variant="h5" className="page-title">
            Post-Payment Management
          </Typography>
          <Typography variant="body2" className="date-display">
            {dayjs().format("MMMM, D YYYY")}
          </Typography>
        </Box>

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
            className="add-customer-button"
          >
            Add Customer
          </Button>
        </Box>
      </Box>

      <Box className="metrics-container">
        <Box className="metrics-row-one">
           <ActiveIndexCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
          />

          <AttendanceDistributionCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
          />

          <ConversionRateCard />
        </Box>

        <Box className="metrics-row-two">
          <PersonalTrainingMetricsCard />

          <AttendanceOverviewCard />
        </Box>
      </Box>

      <Box className="main-container">
        <Box className="filter-container">
          <Box className="filters">
            <TextField
              variant="outlined"
              size="small"
              placeholder="Search customer..."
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
                  sx: { borderRadius: 2 },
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
                  fetchCustomers({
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
                  <TextField
                    {...params}
                    label="Post-Payment Stages"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "0.5rem",
                      },
                    }}
                  />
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
                <TableCell className="column-header">Membership Status</TableCell>
                <TableCell className="column-header">Source</TableCell>
                <TableCell className="column-header">Center</TableCell>
                <TableCell className="column-header">Customer</TableCell>
                <TableCell className="column-header">Membership</TableCell>
                <TableCell className="column-header">Payment Info</TableCell>
                <TableCell className="column-header">Renewal Status</TableCell>
                <TableCell className="column-header">Follow-up</TableCell>
                <TableCell className="contact-cell">Contact</TableCell>
                {funnelStages
                  .filter((stage) => stage.isActive)
                  .map((stage) => (
                    <TableCell key={stage.id}>
                      <Box className="stage-cell-box">
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          fontSize="0.875rem"
                          sx={{ mb: 0.5 }}
                        >
                          {stage.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          fontWeight={600}
                          fontSize="0.75rem"
                        >
                          ({String(stageCounts[stage.id] || 0).padStart(2, "0")}
                          )
                        </Typography>
                      </Box>
                    </TableCell>
                  ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {customers.length > 0 ? (
                customers.map((customer) => {
                  const currentStage = funnelStages.find(
                    (stage) => stage.id === customer.currentStageId
                  );
                  const currentPosition = currentStage
                    ? currentStage.position
                    : 0;

                  return (
                    <TableRow key={customer.id}>
                      <TableCell className="indicator-cell">
                        <Box
                          sx={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            backgroundColor: getMembershipStatusColor(customer.membershipStatus),
                          }}
                        />
                      </TableCell>

                      <TableCell className="column-value">
                        <Typography
                          variant="body2"
                          sx={{
                            color: getMembershipStatusColor(customer.membershipStatus),
                            fontWeight: 600,
                            textTransform: 'capitalize'
                          }}
                        >
                          {customer.membershipStatus}
                        </Typography>
                      </TableCell>

                      <TableCell className="column-value">
                        {customer.source?.name || "N/A"}
                      </TableCell>

                      <TableCell className="column-value">
                        {branches.find(
                          (branch) => branch.branch_id === customer.branchId
                        )?.name || "N/A"}
                      </TableCell>

                      <TableCell className="column-value">
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {customer.name}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {customer.phoneNumber}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell className="column-value">
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {customer.membershipType}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            Expires: {dayjs(customer.expiryDate).format("MMM DD, YYYY")}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell className="column-value">
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            ₹{customer.totalAmount.toLocaleString()}
                          </Typography>
                          {customer.pendingAmount > 0 && (
                            <Typography variant="caption" sx={{ color: '#f44336' }}>
                              Pending: ₹{customer.pendingAmount.toLocaleString()}
                            </Typography>
                          )}
                          <Typography variant="caption" color="textSecondary">
                            Paid: {dayjs(customer.paymentDate).format("MMM DD, YYYY")}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell className="column-value">
                        <Typography
                          variant="body2"
                          sx={{
                            color: getRenewalStatusColor(customer.renewalStatus),
                            fontWeight: 600,
                            textTransform: 'capitalize'
                          }}
                        >
                          {customer.renewalStatus.replace('_', ' ')}
                        </Typography>
                      </TableCell>

                      <TableCell className="column-value">
                        {customer.followUp && typeof customer.followUp === "number"
                          ? (() => {
                              const { date, time } = parseAndFormatUTCDateTime(
                                customer.followUp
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
                              if (selectedCustomerIdForActions === customer.id) {
                                setSelectedCustomerIdForActions(null);
                              } else {
                                setSelectedCustomerIdForActions(customer.id);
                              }
                              setSelectedCustomerId(customer.id);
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
                                selectedCustomerIdForActions === customer.id
                                  ? "flex"
                                  : "none",
                            }}
                          >
                            <IconButton
                              size="large"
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
                              size="large"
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
                  <TableCell colSpan={15} align="center">
                    No customers found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Pagination
          variant="outlined"
          size="large"
          count={Math.ceil(totalCustomers / pageSize)}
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
          onCreate={() => handleNewCustomerCreate()}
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
            setSelectedCustomerIdForActions(null);
            setSelectedCustomerId(null);
          }}
          leadId={selectedCustomerId}
          onCreate={() => handleNewCustomerCreate()}
        />
      )}
    </Box>
  );
};

export default PostPaymentManagement;