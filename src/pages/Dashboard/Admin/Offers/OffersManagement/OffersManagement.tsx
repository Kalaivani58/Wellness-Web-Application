import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Card,
  CardContent,
  CircularProgress,
  InputAdornment,
} from "@mui/material";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import CategoryIcon from "@mui/icons-material/Category";
import { LocalOffer, Person, AccessTime, Category } from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import { convertDayjsToTimestamp } from "../../../../../utils/TimeUtils";
import searchGif from "../../../../../assets/media/gif/search.gif";
import "./OffersManagement.scss";
import { id } from "date-fns/locale";

interface Offer {
  id: number;
  serviceType: string;
  targetAudience: TargetAudience;
  offerType: string;
  offerCode: string;
  offerName: string;
  initiatedBy: string;
  createdOn: string;
  approvedDate: string;
  lastUsed: number | null;
  status: boolean;
  noOfUsage: number;
}

interface TargetAudience {
  id: number;
  service_name: string;
  value: string;
  label: string;
}

interface Props {
  branchId: number;
}

const mapOfferTypeToApi = (label: string): string => {
  const mapping: Record<string, string> = {
    "% Discount": "discount",
    "Wallet Points": "wallet",
    "Fixed Amount": "voucher",
    "Free Trial": "extension",
    Cashback: "goodie",
  };
  return mapping[label] || "";
};

const mapStatusToApi = (label: string): string => {
  const mapping: Record<string, string> = {
    Active: "approved",
    Pending: "pending",
    Expired: "rejected",
  };
  return mapping[label] || "";
};

const OffersManagement: React.FC<Props> = ({ branchId }) => {
  const offerTypes = ["Extension", "Discount", "Voucher", "Wallet", "Goodie"];
  const [offers, setOffers] = useState<Offer[]>([]);
  const [serviceTypes, setServiceTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [offerTypeFilter, setOfferTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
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
    fetchOffers();
    apiGet(API.get_service_types_api(branchId, "offer"))
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          setServiceTypes(res.data);
        } else {
          setServiceTypes([]);
          showAlert("Failed to fetch service types.", "error");
        }
      })
      .catch(() => {
        setServiceTypes([]);
        showAlert(
          "Error occurred while fetching service types. Please try again later.",
          "error"
        );
      });
  }, [branchId]);

  const fetchOffers = ({
    search,
    serviceTypeId,
    offerTypeFilter,
    statusFilter,
    date,
  }: {
    search?: string;
    serviceTypeId?: string;
    date?: string;
    offerTypeFilter?: string;
    statusFilter?: boolean;
  } = {}) => {
    const queryParams = new URLSearchParams();
    queryParams.append("branchId", String(branchId));
    if (search) queryParams.append("search", search);
    if (serviceTypeId) queryParams.append("serviceTypeId", serviceTypeId);
    if (date) queryParams.append("createdDate", date);
    if (offerTypeFilter) queryParams.append("offerType", offerTypeFilter);
    if (statusFilter) queryParams.append("isActive", statusFilter.toString());

    apiGet(`${API.GET_APPROVED_OFFER_LIST_API}?${queryParams.toString()}`)
      .then((res) => {
        const statusCode = res?.status?.code;
        const message = res?.status?.message || "Unknown response";

        if (statusCode === 1000) {
          const rawResults = res?.data?.results || [];

          const transformedOffers: Offer[] = rawResults.map((item: any) => ({
            id: item.id,
            serviceType: item.service_type_name || "-",
            targetAudience: item.target_audience || "-",
            offerType: item.offer_type || "-",
            offerCode: item.offer_code || "-",
            offerName: item.offer_name || "-",
            initiatedBy: item.created_by || "-",
            createdOn: item.created_on || "-",
            approvedDate: item.approved_date || "-",
            lastUsed: item.last_used_date || "-",
            status: item.isactive,
            noOfUsage: item.usage_count || 0,
          }));

          setOffers(transformedOffers);
        } else {
          setOffers([]);
          showAlert(message || "Failed to fetch offers.", "error");
        }
      })
      .catch(() => {
        setOffers([]);
        showAlert(
          "Error occurred while fetching offers. Please try again later.",
          "error"
        );
      });
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const params: any = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (serviceTypeFilter) params.serviceTypeId = serviceTypeFilter;
      if (dateFilter)
        params.date = convertDayjsToTimestamp(dateFilter).toString();
      if (offerTypeFilter) params.offerTypeFilter = offerTypeFilter?.toLowerCase().trim();
      if (statusFilter) params.statusFilter = statusFilter === "Active" ? true : false;

      fetchOffers(params);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [
    searchTerm,
    serviceTypeFilter,
    dateFilter,
    offerTypeFilter,
    statusFilter,
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "success";
      case "expired":
        return "error";
    }
  };

  return (
    <Box className="offers-management">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="content-card">
        <CardContent>
          <Box className="filters-row">
            <Box className="search-input-wrapper">
              <img src={searchGif} alt="search" className="search-icon" />
              <TextField
                placeholder="Search offers..."
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </Box>

            <Box className="dropdown-group">
              <FormControl size="small" className="filter-dropdown">
                <Select
                  value={offerTypeFilter}
                  onChange={(e) => {
                    const selectedValue = e.target.value;
                    setOfferTypeFilter(selectedValue);
                  }}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <CategoryIcon />
                          <Typography variant="body2">Offer Type</Typography>
                        </Box>
                      );
                    }
                    return selected;
                  }}
                >
                  {offerTypes.map((type, index) => (
                    <MenuItem key={index} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={dateFilter}
                  onChange={(newDate) => setDateFilter(newDate)}
                  inputFormat="DD/MM/YYYY"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Select Date"
                      size="small"
                      className="filter-select date-picker-input"
                      
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start">
                            <AccessTime fontSize="small" />
                          </InputAdornment>
                        ),
                        endAdornment: params.InputProps?.endAdornment,
                      }}
                    />
                  )}
                />
              </LocalizationProvider>

              <FormControl size="small" className="filter-dropdown">
                <Select
                  value={serviceTypeFilter}
                  onChange={(e) => setServiceTypeFilter(e.target.value)}
                  displayEmpty
                  renderValue={() => (
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <Category fontSize="small" />
                      <Typography variant="body2" color="textSecondary">
                        {serviceTypeFilter
                          ? serviceTypes.find(
                              (s) => String(s.id) === serviceTypeFilter
                            )?.name
                          : "Service Type"}
                      </Typography>
                    </Box>
                  )}
                >
                  {serviceTypes.map((type) => (
                    <MenuItem key={type.id} value={String(type.id)}>
                      {type.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" className="filter-dropdown">
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  displayEmpty
                  renderValue={() => (
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <Person fontSize="small" />
                      <Typography variant="body2" color="textSecondary">
                        {statusFilter || "Status"}
                      </Typography>
                    </Box>
                  )}
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Expired">Expired</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {loading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer className="table-container">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Service Type</TableCell>
                    <TableCell>Target Audience</TableCell>
                    <TableCell>Offer Type</TableCell>
                    <TableCell>Offer Code</TableCell>
                    <TableCell>Offer Name</TableCell>
                    <TableCell>Initiated By</TableCell>
                    <TableCell>Created On</TableCell>
                    <TableCell>Approved Date</TableCell>
                    <TableCell>Last Used</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>No of Usage</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {offers.map((offer, index) => (
                    <TableRow key={offer.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{offer.serviceType || "-"}</TableCell>
                      <TableCell>{offer.targetAudience.label || "-"}</TableCell>
                      <TableCell>{offer.offerType || "-"}</TableCell>
                      <TableCell>{offer.offerCode || "-"}</TableCell>
                      <TableCell>{offer.offerName || "-"}</TableCell>
                      <TableCell>{offer.initiatedBy || "-"}</TableCell>
                      <TableCell>{offer.createdOn || "-"}</TableCell>
                      <TableCell>{offer.approvedDate || "-"}</TableCell>
                      <TableCell>{offer.lastUsed || "-"}</TableCell>
                      <TableCell>
                        <Chip
                          label={offer.status ? "Active" : "Expired"}
                          color={
                            getStatusColor(
                              offer.status ? "Actual" : "Expired"
                            ) as any
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{offer.noOfUsage ?? 0}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default OffersManagement;
