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
  InputAdornment,
} from "@mui/material";
import {
  Sort,
  LocalOffer,
  AccessTime,
  Category,
} from "@mui/icons-material";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import "./OfferUtilizationData.scss";
import searchGif from "../../../../../assets/media/gif/search.gif";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";

interface OfferUtilizationDataProps {
  branchId: number | null;
}

interface UtilizationRecord {
  sNo: number;
  memberName: string;
  memberId: string;
  service: string;
  targetAudience: string;
  offerUsed: string;
  dateOfUsage: string;
  value: string;
  finalPayment: string;
}

interface ServiceType {
  id: number;
  name: string;
}

// Backend enum mapping
const offerTypeMapping: { [key: string]: string } = {
  "% Discount": "discount",
  "Flat % Discount": "discount",
  Voucher: "voucher",
  "Wallet Points": "wallet",
  Goodie: "goodie",
  Extensions: "extension",
};

const sortOptions = [
  { label: "Name (A → Z)", sortBy: "member_name", sortDir: "asc" },
  { label: "Name (Z → A)", sortBy: "member_name", sortDir: "desc" },
  { label: "Member ID (Low → High)", sortBy: "member_id", sortDir: "asc" },
  { label: "Member ID (High → Low)", sortBy: "member_id", sortDir: "desc" },
];

const OfferUtilizationData: React.FC<OfferUtilizationDataProps> = ({ branchId }) => {
  const [utilizationData, setUtilizationData] = useState<UtilizationRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState(sortOptions[0]);
  const [offerUsedFilter, setOfferUsedFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
  const [serviceTypeFilter, setServiceTypeFilter] = useState("");
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);

  const fetchData = () => {
    if (!branchId) return;

    const params = new URLSearchParams({
      branch_id: branchId.toString(),
      status: "approved",
      search: searchTerm,
      sort_by: sortOption.sortBy,
      sort_dir: sortOption.sortDir,
      limit: "100",
      offset: "0",
    });

    if (offerUsedFilter && offerTypeMapping[offerUsedFilter]) {
      params.append("offer_type", offerTypeMapping[offerUsedFilter]);
    }

    if (dateFilter) {
      params.append("created_date", dateFilter.format("YYYY-MM-DD"));
    }

    if (serviceTypeFilter) {
      params.append("service_type_id", serviceTypeFilter);
    }

    apiGet(`${API.GET_OFFERS_UTILIZATION_API}?${params.toString()}`).then((res) => {
      if (res?.status?.code === 1000 && Array.isArray(res.data.results)) {
        const transformed = res.data.results.map((item: any, index: number) => ({
          sNo: index + 1,
          memberName: item.member_name || "-",
          memberId: item.member_id || "-",
          service: item.service || "-",
          targetAudience: item.target_audience || "-",
          offerUsed: item.offer_code || "-",
          dateOfUsage: item.created_date?.split("T")[0] || "-",
          value: item.value || "-",
          finalPayment: item.final_payment || "-",
        }));
        setUtilizationData(transformed);
      } else {
        setUtilizationData([]);
      }
    });
  };

  useEffect(() => {
    fetchData();
  }, [branchId, searchTerm, sortOption, offerUsedFilter, dateFilter, serviceTypeFilter]);

  useEffect(() => {
    if (!branchId) return;

    apiGet(API.get_service_types_api(branchId,"offer")).then((res) => {
      if (res?.status?.code === 1000 && Array.isArray(res.data)) {
        const types = res.data.map((item: any) => ({
          id: item.id,
          name: item.name || "Unnamed",
        }));
        setServiceTypes(types);
      } else {
        setServiceTypes([]);
      }
    });
  }, [branchId]);

  return (
    <Box className="offer-utilization-data">
      <Box className="content-card">
        <Box className="filters-row">
          <Box className="search-input-wrapper">
            <img src={searchGif} alt="search" className="search-icon" />
            <TextField
              placeholder="Search"
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </Box>

          <Box className="dropdown-group">
            {/* Sort */}
            <FormControl size="small" className="filter-dropdown">
              <Select
                value={sortOption.label}
                onChange={(e) =>
                  setSortOption(
                    sortOptions.find((opt) => opt.label === e.target.value) || sortOptions[0]
                  )
                }
                displayEmpty
                renderValue={() => (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Sort fontSize="small" />
                    <Typography variant="body2" color="textSecondary">
                      Sort
                    </Typography>
                  </Box>
                )}
              >
                {sortOptions.map((opt) => (
                  <MenuItem key={opt.label} value={opt.label}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Date */}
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
                      Service Type
                    </Typography>
                  </Box>
                )}
              >
                <MenuItem value="">All Services</MenuItem>
                {serviceTypes.map((type) => (
                  <MenuItem key={type.id} value={type.id.toString()}>
                    {type.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Offer Type */}
            <FormControl size="small" className="filter-dropdown">
              <Select
                value={offerUsedFilter}
                onChange={(e) => setOfferUsedFilter(e.target.value)}
                displayEmpty
                renderValue={() => (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <LocalOffer fontSize="small" />
                    <Typography variant="body2" color="textSecondary">
                      Offer Used
                    </Typography>
                  </Box>
                )}
              >
                <MenuItem value="">All Offers</MenuItem>
                {Object.keys(offerTypeMapping).map((label) => (
                  <MenuItem key={label} value={label}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>

        {/* Table */}
        <TableContainer className="table-container">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Member Name</TableCell>
                <TableCell>Member ID</TableCell>
                <TableCell>Service</TableCell>
                <TableCell>Target Audience</TableCell>
                <TableCell>Offer Used</TableCell>
                <TableCell>Date of Usage</TableCell>
                <TableCell>Value</TableCell>
                <TableCell>Final Payment</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {utilizationData.map((record) => (
                <TableRow key={record.sNo}>
                  <TableCell>{record.sNo}</TableCell>
                  <TableCell>{record.memberName}</TableCell>
                  <TableCell>{record.memberId}</TableCell>
                  <TableCell>{record.service}</TableCell>
                  <TableCell>{record.targetAudience}</TableCell>
                  <TableCell>{record.offerUsed}</TableCell>
                  <TableCell>{record.dateOfUsage}</TableCell>
                  <TableCell>{record.value}</TableCell>
                  <TableCell>{record.finalPayment}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default OfferUtilizationData;
