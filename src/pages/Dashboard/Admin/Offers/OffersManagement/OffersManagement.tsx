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
import { LocalOffer, Person, AccessTime, Category } from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";

import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import searchGif from "../../../../../assets/media/gif/search.gif";
import "./OffersManagement.scss";

interface Offer {
  id: number;
  service: string;
  targetAudience: string;
  offerType: string;
  offerCode: string;
  offerName: string;
  initiatedBy: string;
  createdOn: string;
  approvedDate: string;
  lastUsed: string;
  status: string;
  noOfUsage: number;
}

interface Props {
  branchId: number | null;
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
  const [offers, setOffers] = useState<Offer[]>([]);
  const [serviceTypes, setServiceTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [offerTypeFilter, setOfferTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);

  useEffect(() => {
    if (!branchId) return;

    apiGet(API.get_service_types_api(branchId, "offer"))
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          setServiceTypes(res.data);
        } else {
          setServiceTypes([]);
        }
      })
      .catch(() => setServiceTypes([]));
  }, [branchId]);

  useEffect(() => {
    if (!branchId) return;

    const queryParams = new URLSearchParams();

    if (searchTerm) queryParams.append("search", searchTerm);
    if (offerTypeFilter)
      queryParams.append("offer_type", mapOfferTypeToApi(offerTypeFilter));
    if (statusFilter)
      queryParams.append("status", mapStatusToApi(statusFilter));
    if (serviceTypeFilter)
      queryParams.append("service_type_id", serviceTypeFilter);
    if (dateFilter && dayjs.isDayjs(dateFilter)) {
      queryParams.append("created_date", dateFilter.format("YYYY-MM-DD"));
    }

    queryParams.append("branch_id", branchId.toString());

    setLoading(true);

    apiGet(`${API.GET_APPROVED_OFFER_LIST_API}?${queryParams.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          setOffers(res.data);
        } else {
          setOffers([]);
        }
      })
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, [
    branchId,
    searchTerm,
    offerTypeFilter,
    statusFilter,
    serviceTypeFilter,
    dateFilter,
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "error";
      case "pending":
        return "warning";
      default:
        return "default";
    }
  };

  return (
    <Box className="offers-management">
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
              {/* Offer Type */}
              <FormControl size="small" className="filter-dropdown">
                <Select
                  value={offerTypeFilter}
                  onChange={(e) => setOfferTypeFilter(e.target.value)}
                  displayEmpty
                  renderValue={() => (
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <LocalOffer fontSize="small" />
                      <Typography variant="body2" color="textSecondary">
                        {offerTypeFilter || "Offer Type"}
                      </Typography>
                    </Box>
                  )}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="% Discount">% Discount</MenuItem>
                  <MenuItem value="Wallet Points">Wallet Points</MenuItem>
                  <MenuItem value="Fixed Amount">Fixed Amount</MenuItem>
                  <MenuItem value="Free Trial">Free Trial</MenuItem>
                  <MenuItem value="Cashback">Cashback</MenuItem>
                </Select>
              </FormControl>

              {/* Date Filter */}
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={dateFilter}
                  onChange={(newDate) => setDateFilter(newDate)}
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

              {/* Service Type */}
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
                  <MenuItem value="">All Services</MenuItem>
                  {serviceTypes.map((type) => (
                    <MenuItem key={type.id} value={String(type.id)}>
                      {type.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Status */}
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
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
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
                    <TableCell>Service</TableCell>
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
                      <TableCell>{offer.service || "-"}</TableCell>
                      <TableCell>{offer.targetAudience || "-"}</TableCell>
                      <TableCell>{offer.offerType || "-"}</TableCell>
                      <TableCell>{offer.offerCode || "-"}</TableCell>
                      <TableCell>{offer.offerName || "-"}</TableCell>
                      <TableCell>{offer.initiatedBy || "-"}</TableCell>
                      <TableCell>{offer.createdOn || "-"}</TableCell>
                      <TableCell>{offer.approvedDate || "-"}</TableCell>
                      <TableCell>{offer.lastUsed || "-"}</TableCell>
                      <TableCell>
                        <Chip
                          label={offer.status}
                          color={getStatusColor(offer.status) as any}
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
