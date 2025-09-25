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
import { Sort, LocalOffer, AccessTime, Category } from "@mui/icons-material";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import "./OfferUtilizationData.scss";
import searchGif from "../../../../../assets/media/gif/search.gif";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Dayjs } from "dayjs";
import CustomAlert from "../../../../../components/Alert/CustomAlert";

interface OfferUtilizationDataProps {
  branchId: number | null;
}

interface TargetAudience {
  id: number;
  service_name: string;
  value: string;
  label: string;
}

interface UtilizationRecord {
  sNo: number;
  memberName: string;
  memberId: number;
  service: string;
  targetAudience: TargetAudience;
  offerType: string;
  dateOfUsage: string;
  value: string;
  finalPayment: string;
}

interface ServiceType {
  id: number;
  name: string;
}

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

const OfferUtilizationData: React.FC<OfferUtilizationDataProps> = ({
  branchId,
}) => {
  const [utilizationData, setUtilizationData] = useState<UtilizationRecord[]>(
    []
  );
  const offerTypes = ["Extension", "Discount", "Voucher", "Wallet", "Goodie"];
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState(sortOptions[0]);
  const [offerUsedFilter, setOfferUsedFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
  const [serviceTypeFilter, setServiceTypeFilter] = useState("");
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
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

  const fetchData = () => {
    if (!branchId) return;

    const params = new URLSearchParams({
      branch_id: branchId.toString(),
      limit: "10",
    });

    if (searchTerm?.trim()) {
      params.append("search", searchTerm.trim());
    }

    if (sortOption?.sortBy) {
      params.append("sort_by", sortOption.sortBy);
    }

    if (sortOption?.sortDir) {
      params.append("sort_dir", sortOption.sortDir);
    }

    if (offerUsedFilter) {
      params.append("offer_type", offerUsedFilter?.toLowerCase().trim());
    }

    if (dateFilter) {
      params.append("date_of_usage", dateFilter.format("YYYY-MM-DD"));
    }

    if (serviceTypeFilter) {
      params.append("service_type_id", serviceTypeFilter);
    }
    apiGet(`${API.GET_OFFERS_UTILIZATION_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data.results)) {
          const transformed = res.data.results.map(
            (item: any, index: number) => ({
              sNo: index + 1,
              memberName: item.member_name || "-",
              memberId: item.member_id || "-",
              service: item.service || "-",
              targetAudience: item.target_audience || "-",
              offerType: item.offer_type || "-",
              dateOfUsage: item.date_of_usage || "-",
              value: item.value || "-",
              finalPayment: item.final_payment || "-",
            })
          );
          setUtilizationData(transformed);
        } else {
          setUtilizationData([]);
          showAlert("Failed to fetch offer utilization data.", "error");
        }
      })
      .catch(() => {
        setUtilizationData([]);
        showAlert(
          "Error occurred while fetching offer utilization data. Please try again later.",
          "error"
        );
      });
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [
    branchId,
    searchTerm,
    sortOption,
    offerUsedFilter,
    dateFilter,
    serviceTypeFilter,
  ]);

  useEffect(() => {
    if (!branchId) return;

    apiGet(API.get_service_types_api(branchId, "offer"))
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          const types = res.data.map((item: any) => ({
            id: item.id,
            name: item.name || "Unnamed",
          }));
          setServiceTypes(types);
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

  return (
    <Box className="offer-utilization-data">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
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
            <FormControl size="small" className="filter-dropdown">
              <Select
                value={sortOption.label}
                onChange={(e) =>
                  setSortOption(
                    sortOptions.find((opt) => opt.label === e.target.value) ||
                      sortOptions[0]
                  )
                }
                displayEmpty
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Sort fontSize="small" />
                        <Typography variant="body2" color="textSecondary">
                          Sort
                        </Typography>
                      </Box>
                    );
                  }

                  return (
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <Sort fontSize="small" />
                      <Typography variant="body2">{selected}</Typography>
                    </Box>
                  );
                }}
              >
                {sortOptions.map((opt) => (
                  <MenuItem key={opt.label} value={opt.label}>
                    {opt.label}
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
                    placeholder="Date of Usage"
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
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Category fontSize="small" />
                        <Typography variant="body2" color="textSecondary">
                          Service Type
                        </Typography>
                      </Box>
                    );
                  }
                  const selectedService = serviceTypes.find(
                    (s) => s.id.toString() === selected
                  );
                  return (
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <Category fontSize="small" />
                      <Typography variant="body2">
                        {selectedService?.name || "Service Type"}
                      </Typography>
                    </Box>
                  );
                }}
              >
                {serviceTypes.map((type) => (
                  <MenuItem key={type.id} value={type.id.toString()}>
                    {type.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" className="filter-dropdown">
              <Select
                value={offerUsedFilter}
                onChange={(e) => setOfferUsedFilter(e.target.value)}
                displayEmpty
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <LocalOffer fontSize="small" />
                        <Typography variant="body2" color="textSecondary">
                          Offer Type
                        </Typography>
                      </Box>
                    );
                  }

                  return (
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <LocalOffer fontSize="small" />
                      <Typography variant="body2">{selected}</Typography>
                    </Box>
                  );
                }}
              >
                {offerTypes.map((type, index) => (
                  <MenuItem key={index} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>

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
                  <TableCell>{record.targetAudience.label}</TableCell>
                  <TableCell>{record.offerType}</TableCell>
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
