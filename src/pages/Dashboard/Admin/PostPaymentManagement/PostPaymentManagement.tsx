import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Box,
  Typography,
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
  ListItemText,
  Badge,
  Button,
  Avatar,
} from "@mui/material";
import { useDebounce } from "use-debounce";
import { Close, WhatsApp } from "@mui/icons-material";
import dayjs from "dayjs";
import "./PostPaymentManagement.scss";
import searchGif from "../../../../assets/media/gif/search.gif";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { useUserContext } from "../../../../context/UserContext";
import ssLogoIcon from "../../../../assets/media/images/ss_logo.png";
import FilterListIcon from "@mui/icons-material/FilterList";
import AttendanceDistributionCard from "./AttendanceDistributionCard/AttendanceDistributionCard";
import ActiveIndexCard from "./ActiveIndexCard/ActiveIndexCard";
import EngagementMetricsCard from "./EngagementMetricsCard/EngagementMetricsCard";
import PersonalTrainingMetricsCard from "./PersonalTrainingMetricsCard/PersonalTrainingMetricsCard";
import GymFootfall from "./GymFootfallCard/GymFootfallCard";
import PaymentHistoryModal from "./TableModals/PaymentHistoryModal";
import MembershipDetailsModal from "./TableModals/MembershipDetailsModal";
import PTDetailsModal from "./TableModals/PTDetailsModal";

interface PostPaymentMember {
  memberName: string;
  memberId: string;
  membershipStart: string;
  membershipEnd: string;
  membershipType: string;
  membershipRenewalStatus: "Yes" | "No" | "--";
  ptTaken: "Yes" | "No" | "--";
  ptRenewalStatus: "Yes" | "No" | "--";
  payment: string;
  avatarUrl?: string;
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
}

interface PaymentModalCustomerDetails {
  avatarUrl?: string;
  name: string;
  memberType: string;
  branchName: string;
}

interface PaymentHistoryEntry {
  id: string;
  date: string;
  mode: string;
  amount: number;
  transactionId?: string;
  receiptUrl?: string;
}

interface MembershipModalCustomerDetails {
  avatarUrl?: string;
  name: string;
  memberType: string;
  branchName: string;
}

interface ActivityData {
  lastInteraction: string;
  status: string;
  visitsThisMonth: number;
}

interface RenewalHistoryEntry {
  id: string;
  date: string;
  status: "Up-Coming" | "Pending" | "Completed" | "Overdue";
}

interface PTModalCustomerDetails {
  avatarUrl?: string;
  name: string;
  ptDashboardTitle: string;
  branchName: string;
}

interface PTSessionSummaryData {
  totalScheduled: number;
  completed: number;
  missed: number;
  upcoming: number;
  attendanceRate: number;
}

interface PTRenewalHistoryEntry {
  id: string;
  date: string;
  status: "Up-Coming" | "Pending" | "Completed" | "Overdue";
}

interface UpcomingPTSessionData {
  id: string;
  dayDate: string;
  time: string;
}

interface PTCancellationRateData {
  overallRate: number;
  clientCancellations: { value: number; max: number };
  trainerCancellations: { value: number; max: number };
}

const PostPaymentManagement = () => {
  const [members, setMembers] = useState<PostPaymentMember[]>([]);
  const [totalMembers, setTotalMembers] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshData, setRefreshData] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearchQuery] = useDebounce(searchQuery, 500);
  const { userRole } = useUserContext();
  const [activityStatusFilter, setActivityStatusFilter] =
    useState<string>("all");
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    entity: undefined,
    branch: [],
  });
  const [branches, setBranches] = useState<Branch[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [selectedMembershipCustomerId, setSelectedMembershipCustomerId] =
    useState<string | null>(null);
  const [isMembershipModalOpen, setIsMembershipModalOpen] =
    useState<boolean>(false);
  const [selectedPaymentCustomerId, setSelectedPaymentCustomerId] = useState<
    string | null
  >(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [paymentModalData, setPaymentModalData] = useState<{
    customerDetails: PaymentModalCustomerDetails | null;
    paymentHistory: PaymentHistoryEntry[];
  } | null>(null);
  const [membershipModalData, setMembershipModalData] = useState<{
    customerDetails: MembershipModalCustomerDetails | null;
    activityData: ActivityData | null;
    renewalHistory: RenewalHistoryEntry[];
  } | null>(null);

  const [selectedPTCustomerId, setSelectedPTCustomerId] = useState<
    string | null
  >(null);
  const [isPTDetailsModalOpen, setIsPTDetailsModalOpen] =
    useState<boolean>(false);
  const [ptDetailsModalData, setPtDetailsModalData] = useState<{
    customerDetails: PTModalCustomerDetails | null;
    sessionSummary: PTSessionSummaryData | null;
    renewalHistory: PTRenewalHistoryEntry[];
    upcomingSessions: UpcomingPTSessionData[];
    cancellationRate: PTCancellationRateData | null;
  } | null>(null);

  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = useCallback(
    (message: string, severity: "error" | "warning" | "info" | "success") => {
      setIsAlertVisible(true);
      setAlertMessage(message);
      setAlertSeverity(severity);
    },
    []
  );

  useEffect(() => {
    const fetchMembers = () => {
      const branchId =
        selectedFilters.branch.length > 0 ? selectedFilters.branch[0] : null;
      if (!branchId) {
        setMembers([]);
        setTotalMembers(0);
        setLoading(false);
        return;
      }

      setLoading(true);
      let url = `${API.POST_PAYMENT_MEMBERS_LIST_API}?branchId=${branchId}`;
      if (activityStatusFilter !== "all") {
        url += `&status=${activityStatusFilter}`;
      }
      if (debouncedSearchQuery) {
        url += `&search=${debouncedSearchQuery}`;
      }

      apiGet(url)
        .then((response) => {
          if (response?.status?.code === 1000) {
            const apiMembers = response.data.members || [];
            setMembers(apiMembers);
            setTotalMembers(response.data.total || apiMembers.length);
          } else {
            showAlert(
              response?.status?.message || "Failed to fetch members",
              "error"
            );
            setMembers([]);
            setTotalMembers(0);
          }
        })
        .catch((error) => {
          showAlert("An error occurred while fetching members.", "error");
          setMembers([]);
          setTotalMembers(0);
        })
        .finally(() => {
          setLoading(false);
        });
    };

    fetchMembers();
  }, [
    selectedFilters.branch,
    debouncedSearchQuery,
    activityStatusFilter,
    refreshData,
    showAlert,
  ]);

  const handleViewMembershipDetails = (member: PostPaymentMember) => {
    const customerDetailsForModal: MembershipModalCustomerDetails = {
      name: member.memberName,
      avatarUrl: member.avatarUrl,
      memberType: member.membershipType,
      branchName:
        branches.find((b) => b.branch_id === selectedFilters.branch[0])?.name ||
        "---",
    };

    setMembershipModalData({
      customerDetails: customerDetailsForModal,
      activityData: null,
      renewalHistory: [],
    });
    setSelectedMembershipCustomerId(member.memberId);
    setIsMembershipModalOpen(true);
  };
  const handleViewPTDetails = async (customerId: string) => {
    const customer = members.find((m) => m.memberId === customerId);

    if (!customer) {
      showAlert(
        `Could not find details for customer ID: ${customerId}`,
        "error"
      );
      return;
    }

    if (customer.ptTaken !== "Yes") {
      showAlert(
        `${customer.memberName} does not have Personal Training.`,
        "info"
      );
      return;
    }

    try {
      setIsPTDetailsModalOpen(true);
      setSelectedPTCustomerId(customerId);
      const [
        sessionSummaryRes,
        upcomingSessionsRes,
        renewalHistoryRes,
        cancellationRateRes,
      ] = await Promise.all([
        apiGet(API.getPtSessionSummaryApi(customerId)),
        apiGet(API.getPtUpcomingSessionsApi(customerId)),
        apiGet(API.getPtRenewalHistoryApi(customerId)),
        apiGet(API.getPtCancellationRateApi(customerId)),
      ]);

      if (
        sessionSummaryRes?.status?.code === 1000 &&
        upcomingSessionsRes?.status?.code === 1000 &&
        renewalHistoryRes?.status?.code === 1000 &&
        cancellationRateRes?.status?.code === 1000
      ) {
        const ptCustomerDetails: PTModalCustomerDetails = {
          name: customer.memberName,
          avatarUrl: customer.avatarUrl,
          ptDashboardTitle: "PT Dashboard",
          branchName:
            branches.find((b) => b.branch_id === selectedFilters.branch[0])
              ?.name || "---",
        };

        setPtDetailsModalData({
          customerDetails: ptCustomerDetails,
          sessionSummary: {
            totalScheduled: sessionSummaryRes.data.totalSessions,
            completed: sessionSummaryRes.data.completed,
            missed: sessionSummaryRes.data.missed,
            upcoming: sessionSummaryRes.data.upcoming,
            attendanceRate: parseFloat(sessionSummaryRes.data.attendanceRate),
          },
          renewalHistory: renewalHistoryRes.data.ptRenewals.map(
            (renewal: any) => ({
              id: `renewal-${renewal.date}`,
              date: dayjs(renewal.date).format("MMM D, YYYY"),
              status: renewal.status,
            })
          ),
          upcomingSessions: upcomingSessionsRes.data.upcomingSessions.map(
            (session: any, index: number) => ({
              id: `session-${index}`,
              dayDate: session.date,
              time: session.time,
            })
          ),
          cancellationRate: {
            overallRate: parseFloat(cancellationRateRes.data.cancellationRate),
            clientCancellations: {
              value: cancellationRateRes.data.clientCancellations,
              max: 100,
            },
            trainerCancellations: {
              value: cancellationRateRes.data.trainerCancellations,
              max: 100,
            },
          },
        });
      } else {
        showAlert("Failed to fetch PT details", "error");
        setIsPTDetailsModalOpen(false);
      }
    } catch (error) {
      showAlert("An error occurred while fetching PT details", "error");
      setIsPTDetailsModalOpen(false);
    }
  };

  const handleViewPaymentInfo = (member: PostPaymentMember) => {
    const customerDetailsForModal: PaymentModalCustomerDetails = {
      name: member.memberName,
      avatarUrl: member.avatarUrl,
      memberType: member.membershipType,
      branchName:
        branches.find((b) => b.branch_id === selectedFilters.branch[0])?.name ||
        "---",
    };

    setPaymentModalData({
      customerDetails: customerDetailsForModal,
      paymentHistory: [],
    });
    setSelectedPaymentCustomerId(member.memberId);
    setIsPaymentModalOpen(true);
  };

  const formatDateRange = (startDateStr: string, endDateStr: string) => {
    const options: Intl.DateTimeFormatOptions = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    };
    const startDate = new Date(startDateStr).toLocaleDateString(
      "en-GB",
      options
    );
    const endDate = new Date(endDateStr).toLocaleDateString("en-GB", options);
    return (
      <Box className="date-range-box">
        <Typography variant="body2" className="date-range-text">
          {startDate}
        </Typography>
        <Typography variant="body2" className="date-range-text">
          -----
        </Typography>
        <Typography variant="body2" className="date-range-text">
          {endDate}
        </Typography>
      </Box>
    );
  };

  useEffect(() => {
    if (userRole === "superadmin") {
      fetchEntities();
      fetchBranches();
    } else if (userRole === "admin") {
      fetchBranches();
    }
  }, [userRole]);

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
            {dayjs().format("MMMM, DD")}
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
        </Box>
      </Box>

      <Box className="metrics-container">
        <Box className="metrics-row-one">
          <ActiveIndexCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
            branchId={
              selectedFilters.branch.length > 0
                ? selectedFilters.branch[0]
                : null
            }
          />

          <AttendanceDistributionCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
            branchId={
              selectedFilters.branch.length > 0
                ? selectedFilters.branch[0]
                : null
            }
          />

          <EngagementMetricsCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
            branchId={
              selectedFilters.branch.length > 0
                ? selectedFilters.branch[0]
                : null
            }
          />
        </Box>

        <Box className="metrics-row-two">
          <PersonalTrainingMetricsCard
            branchId={
              selectedFilters.branch.length > 0
                ? selectedFilters.branch[0]
                : null
            }
            refreshData={refreshData}
            setRefreshData={setRefreshData}
          />

          <GymFootfall
            branchId={
              selectedFilters.branch.length > 0
                ? selectedFilters.branch[0]
                : null
            }
          />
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
              InputProps={{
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
              }}
              className="search-bar"
            />
            <TextField
              select
              size="small"
              value={activityStatusFilter}
              onChange={(e) => {
                const newStatus = e.target.value;
                setActivityStatusFilter(newStatus);
              }}
              className="activity-filter"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterListIcon className="filter-icon" />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="all">All Users</MenuItem>
              <MenuItem value="Yes">Active</MenuItem>
              <MenuItem value="No">Inactive</MenuItem>
            </TextField>
          </Box>
        </Box>

        <TableContainer className="table-container">
          <Table>
            <TableHead>
              <TableRow className="headers-row">
                <TableCell className="indicator-cell" />
                <TableCell className="indicator-cell" />
                <TableCell className="column-header" align="left">
                  Member Name
                </TableCell>
                <TableCell className="column-header" align="left">
                  Member ID
                </TableCell>
                <TableCell className="column-header" align="center">
                  Membership Start & End Date
                </TableCell>
                <TableCell className="column-header" align="left">
                  Membership Type
                </TableCell>
                <TableCell className="column-header" align="center">
                  Membership
                </TableCell>
                <TableCell className="column-header" align="center">
                  Membership Renewal Status
                </TableCell>
                <TableCell className="column-header" align="center">
                  PT Taken
                </TableCell>
                <TableCell className="column-header" align="center">
                  PT Renewal Status
                </TableCell>
                <TableCell className="column-header" align="center">
                  Payment
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={11} align="center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : members.length > 0 ? (
                members.map((member) => (
                  <TableRow key={member.memberId} hover>
                    <TableCell className="indicator-cell">
                      <Tooltip
                        placement="top"
                        title={"App status unknown"}
                        arrow
                      >
                        <img
                          src={ssLogoIcon}
                          alt="SS Logo"
                          className="ss-logo"
                        />
                      </Tooltip>
                    </TableCell>
                    <TableCell className="indicator-cell">
                      <Tooltip
                        placement="top"
                        title={"WhatsApp available"}
                        arrow
                      >
                        <WhatsApp className="whatsapp-icon" />
                      </Tooltip>
                    </TableCell>
                    <TableCell className="column-value">
                      <Box className="member-name-cell-box">
                        <Badge
                          overlap="circular"
                          anchorOrigin={{
                            vertical: "bottom",
                            horizontal: "right",
                          }}
                          variant="dot"
                          className={`member-avatar-badge ${
                            member.membershipRenewalStatus === "Yes"
                              ? "status-active"
                              : member.membershipRenewalStatus === "No"
                              ? "status-inactive"
                              : "status-transparent"
                          }`}
                        >
                          <Avatar
                            src={member.avatarUrl}
                            className="member-avatar"
                          >
                            {member.memberName.charAt(0).toUpperCase()}
                          </Avatar>
                        </Badge>
                        <Typography
                          variant="body2"
                          className="member-name-text"
                        >
                          {member.memberName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell className="column-value" align="left">
                      {member.memberId}
                    </TableCell>
                    <TableCell className="column-value" align="center">
                      {formatDateRange(
                        member.membershipStart,
                        member.membershipEnd
                      )}
                    </TableCell>
                    <TableCell className="column-value" align="left">
                      {member.membershipType}
                    </TableCell>
                    <TableCell className="column-value" align="center">
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => handleViewMembershipDetails(member)}
                        className="table-action-button"
                      >
                        View
                      </Button>
                    </TableCell>
                    <TableCell className="column-value-status" align="center">
                      <Typography
                        variant="body2"
                        className={`status-text ${
                          member.membershipRenewalStatus === "Yes"
                            ? "status-yes"
                            : member.membershipRenewalStatus === "No"
                            ? "status-no"
                            : "status-text-neutral"
                        }`}
                      >
                        {member.membershipRenewalStatus}
                      </Typography>
                    </TableCell>
                    <TableCell className="column-value" align="center">
                      {member.ptTaken === "Yes" ? (
                        <Button
                          variant="text"
                          size="small"
                          onClick={() => handleViewPTDetails(member.memberId)}
                          className="table-action-button"
                        >
                          View
                        </Button>
                      ) : (
                        <Typography
                          variant="body2"
                          className="status-text-neutral"
                        >
                          {member.ptTaken}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell className="column-value-status" align="center">
                      <Typography
                        variant="body2"
                        className={`status-text ${
                          member.ptRenewalStatus === "Yes"
                            ? "status-yes"
                            : member.ptRenewalStatus === "No"
                            ? "status-no"
                            : "status-text-neutral"
                        }`}
                      >
                        {member.ptRenewalStatus}
                      </Typography>
                    </TableCell>
                    <TableCell className="column-value" align="center">
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => handleViewPaymentInfo(member)}
                        className="table-action-button"
                      >
                        {member.payment}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={11} align="center">
                    {searchQuery || activityStatusFilter !== "all"
                      ? "Data not found for the current filter."
                      : "No members found for the selected branch."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Pagination
          variant="outlined"
          size="large"
          count={Math.ceil(totalMembers / 10)}
          page={1}
          onChange={() => {}}
          className="pagination"
        />
      </Box>

      {isMembershipModalOpen && membershipModalData && (
        <MembershipDetailsModal
          open={isMembershipModalOpen}
          onClose={() => {
            setIsMembershipModalOpen(false);
            setMembershipModalData(null);
            setSelectedMembershipCustomerId(null);
          }}
          customerDetails={membershipModalData.customerDetails}
          userId={selectedMembershipCustomerId}
          showAlert={showAlert}
        />
      )}

      {isPaymentModalOpen && paymentModalData && (
        <PaymentHistoryModal
          open={isPaymentModalOpen}
          onClose={() => {
            setIsPaymentModalOpen(false);
            setPaymentModalData(null);
            setSelectedPaymentCustomerId(null);
          }}
          customerDetails={paymentModalData.customerDetails}
          userId={selectedPaymentCustomerId}
        />
      )}

      {isPTDetailsModalOpen && (
        <PTDetailsModal
          open={isPTDetailsModalOpen}
          onClose={() => {
            setIsPTDetailsModalOpen(false);
            setSelectedPTCustomerId(null);
          }}
          userId={selectedPTCustomerId ?? undefined}
          customerDetails={{
            name:
              members.find((m) => m.memberId === selectedPTCustomerId)
                ?.memberName || "",
            avatarUrl: members.find((m) => m.memberId === selectedPTCustomerId)
              ?.avatarUrl,
            ptDashboardTitle: "PT Dashboard",
            branchName:
              branches.find((b) => b.branch_id === selectedFilters.branch[0])
                ?.name || "---",
          }}
        />
      )}
    </Box>
  );
};
export default PostPaymentManagement;
