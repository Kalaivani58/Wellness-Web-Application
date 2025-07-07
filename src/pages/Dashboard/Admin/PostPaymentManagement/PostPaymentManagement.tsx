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
import ssLogoIcon from "../../../../assets/media/images/ss_logo.png"
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import FilterListIcon from '@mui/icons-material/FilterList';
import OnCallDetails from "./OnCallDetails/OnCallDetails";
import AttendanceDistributionCard from "./AttendanceDistributionCard/AttendanceDistributionCard";
import ActiveIndexCard from "./ActiveIndexCard/ActiveIndexCard";
import EngagementMetricsCard from "./EngagementMetricsCard/EngagementMetricsCard";
import PersonalTrainingMetricsCard from "./PersonalTrainingMetricsCard/PersonalTrainingMetricsCard";
import GymFootfall from "./GymFootfallCard/GymFootfallCard";
import { Avatar } from "@mui/material";
import PaymentHistoryModal from "./TableModals/PaymentHistoryModal";
import MembershipDetailsModal from "./TableModals/MembershipDetailsModal";
import PTDetailsModal from "./TableModals/PTDetailsModal";

interface PostPaymentMember {
  memberName: string;
  memberId: string;
  membershipStart: string;
  membershipEnd: string;
  membershipType: string;
  membershipRenewalStatus: 'Yes' | 'No' | '--';
  ptTaken: 'Yes' | 'No' | '--';
  ptRenewalStatus: 'Yes' | 'No' | '--';
  payment: string;
  // Add a placeholder for avatar if not in API response
  avatarUrl?: string;
}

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

interface CustomerTableRow {
  id: string;
  whatsappNumber: string;
  appDownloaded: boolean;
  avatarUrl?: string;
  memberName: string;
  status: 'active' | 'inactive';
  memberId: string;
  membershipStartDate: string;
  membershipEndDate: string;
  membershipType: string;
  isMembershipRenewable: boolean;
  hasPersonalTraining: boolean;
  isPTRenewable: boolean;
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
  status: 'Up-Coming' | 'Pending' | 'Completed' | 'Overdue';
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
  status: 'Up-Coming' | 'Pending' | 'Completed' | 'Overdue';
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
  const [activityStatusFilter, setActivityStatusFilter] = useState<string>('all'); // State for the new filter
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
  const [selectedMembershipCustomerId, setSelectedMembershipCustomerId] = useState<string | null>(null);
  const [isMembershipModalOpen, setIsMembershipModalOpen] = useState<boolean>(false);
  const [selectedPTCustomerId, setSelectedPTCustomerId] = useState<string | null>(null);
  const [isPTModalOpen, setIsPTModalOpen] = useState<boolean>(false);
  const [selectedPaymentCustomerId, setSelectedPaymentCustomerId] = useState<string | null>(null);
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

  const [isPTDetailsModalOpen, setIsPTDetailsModalOpen] = useState<boolean>(false);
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

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const fetchMembers = () => {
    const branchId = selectedFilters.branch.length > 0 ? selectedFilters.branch[0] : null;
    if (!branchId) {
      setMembers([]);
      setTotalMembers(0);
      return;
    }

    const url = `${API.POST_PAYMENT_MEMBERS_LIST_API}?branchId=${branchId}`;
    apiGet(url)
      .then((response) => {
        if (response?.status?.code === 1000) {
          const apiMembers = response.data.members || [];
          // Add a placeholder avatar for display purposes
          const membersWithAvatars = apiMembers.map((member: PostPaymentMember) => ({
            ...member,
            avatarUrl: `https://i.pravatar.cc/150?u=${member.memberId}`
          }));
          setMembers(membersWithAvatars);
          setTotalMembers(response.data.total || apiMembers.length);
        } else {
          showAlert(response?.status?.message || "Failed to fetch members", "error");
          setMembers([]);
          setTotalMembers(0);
        }
      })
      .catch((error) => {
        showAlert("An error occurred while fetching members.", "error");
        setMembers([]);
        setTotalMembers(0);
      });
  };

  // const mockCustomers: CustomerTableRow[] = [
  //   {
  //     id: "848392",
  //     appDownloaded: false,
  //     whatsappNumber: "+1234567890", // Example number
  //     avatarUrl: "https://example.com/avatars/nithish.png", // Placeholder
  //     memberName: "Nithish",
  //     status: 'active',
  //     memberId: "848392",
  //     membershipStartDate: "2025-04-16",
  //     membershipEndDate: "2025-10-16",
  //     membershipType: "6 Month",
  //     isMembershipRenewable: true,
  //     hasPersonalTraining: true,
  //     isPTRenewable: true,
  //   },
  //   {
  //     id: "848393",
  //     appDownloaded: false,
  //     whatsappNumber: "+0987654321", // Example number
  //     avatarUrl: "https://example.com/avatars/kalaivani.png", // Placeholder
  //     memberName: "Kalaivani",
  //     status: 'inactive',
  //     memberId: "848393",
  //     membershipStartDate: "2025-04-16",
  //     membershipEndDate: "2025-10-16",
  //     membershipType: "3 Month",
  //     isMembershipRenewable: false,
  //     hasPersonalTraining: false, // Assuming "--" means no PT taken
  //     isPTRenewable: false,     // Assuming "--" means not applicable or no
  //   },
  //   {
  //     id: "848394",
  //     appDownloaded: false,
  //     whatsappNumber: "+1122334455", // Example number
  //     avatarUrl: "https://example.com/avatars/another.png", // Placeholder
  //     memberName: "Priya Dharshan",
  //     status: 'active',
  //     memberId: "848394",
  //     membershipStartDate: "2025-05-07",
  //     membershipEndDate: "2025-11-01",
  //     membershipType: "1 Year",
  //     isMembershipRenewable: true,
  //     hasPersonalTraining: true,
  //     isPTRenewable: true,
  //   },
  // ];

  useEffect(() => {
    if (selectedFilters.branch.length > 0) {
      fetchMembers();
    }
  }, [selectedFilters.branch, refreshData]);

  const handleWhatsAppClick = (whatsappNumber: string | undefined) => {
    if (whatsappNumber) {
      // Logic to open WhatsApp chat, e.g., window.open(`https://wa.me/${whatsappNumber}`, '_blank');
      showAlert(`Opening WhatsApp for ${whatsappNumber}`, "info");
    }
  };

  const handleViewMembershipDetails = (customerId: string) => {
    const customer = mockCustomers.find(c => c.id === customerId);

    if (customer) {
      const customerDetailsForModal: MembershipModalCustomerDetails = {
        name: customer.memberName,
        avatarUrl: customer.avatarUrl,
        memberType: "Standard Member", // This might come from more detailed customer data
        branchName: "Vadavalli" // This might come from customer data or a general context
      };

      // Mock activity and renewal data (replace with actual fetch)
      const activityForCustomer: ActivityData = {
        lastInteraction: '6',
        status: 'Active',
        visitsThisMonth: 16,
      };
      const renewalsForCustomer: RenewalHistoryEntry[] = [
        { id: '1', date: 'Jan 11, 2025', status: 'Up-Coming' },
        { id: '2', date: 'Jun 11, 2025', status: 'Pending' },
        { id: '3', date: 'Jan 11, 2025', status: 'Completed' },
        { id: '4', date: 'Jun 11, 2024', status: 'Completed' },
        { id: '5', date: 'Jan 11, 2025', status: 'Up-Coming' },
        { id: '6', date: 'Jun 11, 2025', status: 'Pending' },
        { id: '7', date: 'Jan 11, 2025', status: 'Completed' },
        { id: '8', date: 'Jun 11, 2024', status: 'Completed' },
      ];

      setMembershipModalData({
        customerDetails: customerDetailsForModal,
        activityData: activityForCustomer,
        renewalHistory: renewalsForCustomer
      });
      setSelectedMembershipCustomerId(customerId);
      setIsMembershipModalOpen(true);
    } else {
      showAlert(`Could not find details for customer ID: ${customerId}`, "error");
    }
  };


const handleViewPTDetails = async (customerId: string) => {
  const customer = members.find(m => m.memberId === customerId);
  
  if (!customer) {
    showAlert(`Could not find details for customer ID: ${customerId}`, "error");
    return;
  }

  if (customer.ptTaken !== 'Yes') {
    showAlert(`${customer.memberName} does not have Personal Training.`, "info");
    return;
  }

  try {
    setIsPTDetailsModalOpen(true);
    setSelectedPTCustomerId(customerId);
    

    
    const [sessionSummaryRes, upcomingSessionsRes, renewalHistoryRes, cancellationRateRes] = await Promise.all([
      apiGet(API.GET_PT_SESSION_SUMMARY(customerId)),
      apiGet(API.GET_PT_UPCOMING_SESSIONS(customerId)),
      apiGet(API.GET_PT_RENEWAL_HISTORY(customerId)),
      apiGet(API.GET_PT_CANCELLATION_RATE(customerId))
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
        branchName: branches.find(b => b.branch_id === selectedFilters.branch[0])?.name || "---"
      };

      setPtDetailsModalData({
        customerDetails: ptCustomerDetails,
        sessionSummary: {
          totalScheduled: sessionSummaryRes.data.totalSessions,
          completed: sessionSummaryRes.data.completed,
          missed: sessionSummaryRes.data.missed,
          upcoming: sessionSummaryRes.data.upcoming,
          attendanceRate: parseFloat(sessionSummaryRes.data.attendanceRate)
        },
        renewalHistory: renewalHistoryRes.data.ptRenewals.map((renewal: any) => ({
          id: `renewal-${renewal.date}`,
          date: dayjs(renewal.date).format('MMM D, YYYY'),
          status: renewal.status
        })),
        upcomingSessions: upcomingSessionsRes.data.upcomingSessions.map((session: any, index: number) => ({
          id: `session-${index}`,
          dayDate: session.date,
          time: session.time
        })),
        cancellationRate: {
          overallRate: parseFloat(cancellationRateRes.data.cancellationRate),
          clientCancellations: { 
            value: cancellationRateRes.data.clientCancellations,
            max: 100
          },
          trainerCancellations: { 
            value: cancellationRateRes.data.trainerCancellations,
            max: 100
          }
        }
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
      branchName: branches.find(b => b.branch_id === selectedFilters.branch[0])?.name || "---"
    };

    setPaymentModalData({
      customerDetails: customerDetailsForModal,
      paymentHistory: [] // The modal will fetch this itself
    });
    setSelectedPaymentCustomerId(member.memberId); // Pass the ID to the modal
    setIsPaymentModalOpen(true);
  };

  // const handleViewPaymentInfo = (customerId: string) => {
  //   const customer = mockCustomers.find(c => c.id === customerId);
  //   if (customer) {

  //     const customerDetailsForModal: PaymentModalCustomerDetails = {
  //       name: customer.memberName,
  //       avatarUrl: customer.avatarUrl,
  //       memberType: "Standard Member",
  //       branchName: "Vadavalli"
  //     };

  //     const historyForCustomer: PaymentHistoryEntry[] = [
  //       { id: '1', date: '12-05-2025', mode: 'UPI', amount: 15000, transactionId: 'TXN1234567890', receiptUrl: '#' },
  //       { id: '2', date: '12-10-2024', mode: 'Net Banking', amount: 15000, transactionId: 'TXN0987654321', receiptUrl: '#' },
  //       { id: '3', date: '12-05-2024', mode: 'Cash', amount: 15000, transactionId: undefined, receiptUrl: '#' },
  //       { id: '4', date: '12-10-2024', mode: 'Net Banking', amount: 15000, transactionId: 'TXN0987654321', receiptUrl: '#' },
  //       { id: '5', date: '12-05-2024', mode: 'Cash', amount: 15000, transactionId: undefined, receiptUrl: '#' },
  //       { id: '6', date: '12-05-2025', mode: 'UPI', amount: 15000, transactionId: 'TXN1234567890', receiptUrl: '#' },
  //       { id: '7', date: '12-10-2024', mode: 'Net Banking', amount: 15000, transactionId: 'TXN0987654321', receiptUrl: '#' },
  //       { id: '8', date: '12-05-2024', mode: 'Cash', amount: 15000, transactionId: undefined, receiptUrl: '#' },
  //       { id: '9', date: '12-10-2024', mode: 'Net Banking', amount: 15000, transactionId: 'TXN0987654321', receiptUrl: '#' },
  //       { id: '10', date: '12-05-2024', mode: 'Cash', amount: 15000, transactionId: undefined, receiptUrl: '#' },
  //     ];

  //     setPaymentModalData({
  //       customerDetails: customerDetailsForModal,
  //       paymentHistory: historyForCustomer
  //     });
  //     setSelectedPaymentCustomerId(customerId);
  //     setIsPaymentModalOpen(true);
  //   } else {
  //     showAlert(`Could not find details for customer ID: ${customerId}`, "error");
  //   }
  // };
  const formatDateRange = (startDateStr: string, endDateStr: string) => {
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
    const startDate = new Date(startDateStr).toLocaleDateString('en-GB', options);
    const endDate = new Date(endDateStr).toLocaleDateString('en-GB', options);
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="body2" sx={{ lineHeight: 1.2 }}>{startDate}</Typography>
        <Typography variant="body2" sx={{ lineHeight: 1.2 }}>-----</Typography>
        <Typography variant="body2" sx={{ lineHeight: 1.2 }}>{endDate}</Typography>
      </Box>
    );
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
    activityStatus = activityStatusFilter,
  }: {
    page?: number;
    pageSize?: number;
    searchQuery?: string;
    branchId?: number[];
    entityId?: number;
    currentStageId?: number[];
    activityStatus?: string;
  }) => {
    const requestBody: any = {
      page,
      pageSize,
      ...(searchQuery && { searchQuery }),
      ...(branchId && { branchId }),
      ...(entityId && { entityId }),
      ...(currentStageId && { currentStageId }),

      paymentStatus: 'paid',
    };
    if (activityStatus && activityStatus !== 'all') {
      requestBody.activityStatus = activityStatus;
    }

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
           branchId={selectedFilters.branch.length > 0 ? selectedFilters.branch[0] : null}
          />

          <AttendanceDistributionCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
            branchId={selectedFilters.branch.length > 0 ? selectedFilters.branch[0] : null}
          />

          <EngagementMetricsCard
            refreshData={refreshData}
            setRefreshData={setRefreshData}
            branchId={selectedFilters.branch.length > 0 ? selectedFilters.branch[0] : null}
          />
        </Box>

        <Box className="metrics-row-two">
          <PersonalTrainingMetricsCard
            branchId={selectedFilters.branch.length > 0 ? selectedFilters.branch[0] : null}
            refreshData={refreshData}
            setRefreshData={setRefreshData}
          />

          <GymFootfall
            branchId={selectedFilters.branch.length > 0 ? selectedFilters.branch[0] : null}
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
            <TextField
              select
              size="small"
              value={activityStatusFilter}
              onChange={(e) => {
                const newStatus = e.target.value;
                setActivityStatusFilter(newStatus);
              }}
              sx={{ width: '12rem', '& .MuiOutlinedInput-root': { borderRadius: '0.5rem' } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterListIcon sx={{ color: 'action.active', mr: 1 }} />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="all">All Users</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
          </Box>
        </Box>

        <TableContainer className="table-container">
          <Table>
            <TableHead>
              <TableRow className="headers-row">
                <TableCell className="indicator-cell" />
                <TableCell className="indicator-cell" />
                <TableCell className="column-header" align="left">Member Name</TableCell>
                <TableCell className="column-header" align="left">Member ID</TableCell>
                <TableCell className="column-header" align="center">Membership Start & End Date</TableCell>
                <TableCell className="column-header" align="left">Membership Type</TableCell>
                <TableCell className="column-header" align="center">Membership</TableCell>
                <TableCell className="column-header" align="center">Membership Renewal Status</TableCell>
                <TableCell className="column-header" align="center">PT Taken</TableCell>
                <TableCell className="column-header" align="center">PT Renewal Status</TableCell>
                <TableCell className="column-header" align="center">Payment</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {members.length > 0 ? (
                members.map((member) => (
                  <TableRow key={member.memberId} hover>
                    <TableCell className="indicator-cell">
                      <Tooltip
                        placement="top"
                        title={"App status unknown"}
                        arrow
                      >
                        <img src={ssLogoIcon} alt="SS Logo" className="ss-logo" />
                      </Tooltip>
                    </TableCell>
                    <TableCell className="indicator-cell">
                      <Tooltip
                        placement="top"
                        title={"WhatsApp available"}
                        arrow
                      >
                        <WhatsApp sx={{ color: "green", fontSize: "1rem" }} />
                      </Tooltip>
                    </TableCell>
                    <TableCell className="column-value" align="left">
                      <Box className="member-name-cell-box">
                        <Avatar src={member.avatarUrl} sx={{ width: 32, height: 32, mr: 1.5 }} />
                        <Typography variant="body2" className="member-name-text">
                          {member.memberName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell className="column-value" align="left">{member.memberId}</TableCell>
                    <TableCell className="column-value" align="center">
                      {formatDateRange(member.membershipStart, member.membershipEnd)}
                    </TableCell>
                    <TableCell className="column-value" align="left">{member.membershipType}</TableCell>
                    <TableCell className="column-value" align="center">
                      <Button variant="text" size="small" onClick={() => handleViewMembershipDetails(member.memberId)} className="table-action-button">
                        View
                      </Button>
                    </TableCell>
                    <TableCell className="column-value-status" align="center">
                      <Typography variant="body2" className="status-text" sx={{ color: member.membershipRenewalStatus === 'Yes' ? '#00FC0D' : '#FF5A5F' }}>
                        {member.membershipRenewalStatus}
                      </Typography>
                    </TableCell>
                    <TableCell className="column-value" align="center">
                      {member.ptTaken === 'Yes' ? (
                        <Button variant="text" size="small" onClick={() => handleViewPTDetails(member.memberId)} className="table-action-button">
                          View
                        </Button>
                      ) : (
                        <Typography variant="body2" className="status-text-neutral">{member.ptTaken}</Typography>
                      )}
                    </TableCell>
                    <TableCell className="column-value-status" align="center">
                      <Typography variant="body2" className="status-text" sx={{ color: member.ptRenewalStatus === 'Yes' ? '#00FC0D' : '#FF5A5F' }}>
                        {member.ptRenewalStatus}
                      </Typography>
                    </TableCell>
                    <TableCell className="column-value" align="center">
                      <Button variant="text" size="small" onClick={() => handleViewPaymentInfo(member)} className="table-action-button">
                        {member.payment}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={11} align="center">
                    No members found for the selected branch.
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

      {isMembershipModalOpen && membershipModalData && (
        <MembershipDetailsModal
          open={isMembershipModalOpen}
          onClose={() => {
            setIsMembershipModalOpen(false);
            setMembershipModalData(null);
          }}
          customerDetails={membershipModalData.customerDetails}
          activityData={membershipModalData.activityData}
          renewalHistory={membershipModalData.renewalHistory}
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
      name: members.find(m => m.memberId === selectedPTCustomerId)?.memberName || '',
      avatarUrl: members.find(m => m.memberId === selectedPTCustomerId)?.avatarUrl,
      ptDashboardTitle: "PT Dashboard",
      branchName: branches.find(b => b.branch_id === selectedFilters.branch[0])?.name || "---"
    }}
  />
)}
    </Box>
  );
};
export default PostPaymentManagement;