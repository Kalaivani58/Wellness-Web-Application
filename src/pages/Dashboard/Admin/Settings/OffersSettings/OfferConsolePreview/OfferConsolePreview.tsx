import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Button,
  IconButton,
  InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { KeyboardArrowDown as KeyboardArrowDownIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";

import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import "./OfferConsolePreview.scss";

interface OfferCardProps {
  name: string;
  createdOn: string;
  schedule: string;
  activePeriod: string;
  status: string;
  audience: string;
  count: number;
}

interface ServiceType {
  id: number;
  name: string;
}

interface OfferConsolePreviewProps {
  branchId: number;
}

const OfferCard: React.FC<OfferCardProps> = ({
  name,
  createdOn,
  schedule,
  activePeriod,
  status,
  audience,
  count,
}) => (
  <Card className="offer-card">
    <CardContent className="offer-card-content">
      <Typography variant="h6" className="offer-name">
        {name}
      </Typography>
      <Box className="offer-details">
        <Box className="detail-item">
          <span className="detail-label">Created On</span>
          <span className="detail-colon">:</span>
          <span className="detail-value">{createdOn}</span>
        </Box>

        <Box className="detail-item">
          <span className="detail-label">Schedule</span>
          <span className="detail-colon">:</span>
          <span className="detail-value">{schedule}</span>
        </Box>

        <Box className="detail-item">
          <span className="detail-label">Active Period</span>
          <span className="detail-colon">:</span>
          <span className="detail-value">{activePeriod}</span>
        </Box>

        <Box className="detail-item">
          <span className="detail-label">Status</span>
          <span className="detail-colon">:</span>
          <span className="detail-value">{status}</span>
        </Box>

        <Box className="detail-item">
          <span className="detail-label">Audience</span>
          <span className="detail-colon">:</span>
          <span className="detail-value">{audience}</span>
        </Box>

        <Box className="detail-item">
          <span className="detail-label">Count</span>
          <span className="detail-colon">:</span>
          <span className="detail-value">{count}</span>
        </Box>
      </Box>
    </CardContent>
    <Box className="offer-card-actions">
      <Button className="preview-button" startIcon={<VisibilityIcon />}>
        Preview Offer
      </Button>
      <IconButton className="delete-button">
        <DeleteIcon />
      </IconButton>
    </Box>
  </Card>
);

const OfferConsolePreview: React.FC<OfferConsolePreviewProps> = ({
  branchId,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [selectedServiceType, setSelectedServiceType] = useState("");
  const [offers, setOffers] = useState<OfferCardProps[]>([]);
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
    apiGet(API.get_service_types_api(branchId, "offer"))
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          setServiceTypes(res.data);
        }
      })
      .catch(() => setServiceTypes([]));
  }, [branchId]);

  const fetchOffers = () => {
    const queryParams = new URLSearchParams();
    queryParams.append("branchId", String(branchId));

    if (searchTerm) queryParams.append("search", searchTerm);
    if (selectedServiceType)
      queryParams.append("serviceTypeId", selectedServiceType);
    if (dateFilter) queryParams.append("date", dateFilter.format("YYYY-MM-DD"));

    apiGet(`${API.GET_APPROVED_OFFER_LIST_API}?${queryParams.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          setOffers(res.data);
        }
      })
      .catch(() => setOffers([]));
  };

  useEffect(() => {
    fetchOffers();
  }, [searchTerm, selectedServiceType, dateFilter]);

  // useEffect(() => {
  //   const mockOffers: OfferCardProps[] = [
  //     {
  //       name: "Offer Name-1",
  //       createdOn: "29-06-25 / 9:00 AM",
  //       schedule: "24-06-25",
  //       activePeriod: "30-06-25",
  //       status: "Active",
  //       audience: "All PT Clients",
  //       count: 100,
  //     },
  //     {
  //       name: "Offer Name-2",
  //       createdOn: "29-06-25 / 9:00 AM",
  //       schedule: "24-06-25",
  //       activePeriod: "30-06-25",
  //       status: "Active",
  //       audience: "All PT Clients",
  //       count: 100,
  //     },
  //     {
  //       name: "Offer Name-3",
  //       createdOn: "29-06-25 / 9:00 AM",
  //       schedule: "24-06-25",
  //       activePeriod: "30-06-25",
  //       status: "Active",
  //       audience: "All PT Clients",
  //       count: 100,
  //     },
  //     {
  //       name: "Offer Name-4",
  //       createdOn: "29-06-25 / 9:00 AM",
  //       schedule: "24-06-25",
  //       activePeriod: "30-06-25",
  //       status: "Active",
  //       audience: "All PT Clients",
  //       count: 100,
  //     },
  //     {
  //       name: "Offer Name-1",
  //       createdOn: "29-06-25 / 9:00 AM",
  //       schedule: "24-06-25",
  //       activePeriod: "30-06-25",
  //       status: "Active",
  //       audience: "All PT Clients",
  //       count: 100,
  //     },
  //     {
  //       name: "Offer Name-2",
  //       createdOn: "29-06-25 / 9:00 AM",
  //       schedule: "24-06-25",
  //       activePeriod: "30-06-25",
  //       status: "Active",
  //       audience: "All PT Clients",
  //       count: 100,
  //     },
  //     {
  //       name: "Offer Name-3",
  //       createdOn: "29-06-25 / 9:00 AM",
  //       schedule: "24-06-25",
  //       activePeriod: "30-06-25",
  //       status: "Active",
  //       audience: "All PT Clients",
  //       count: 100,
  //     },
  //     {
  //       name: "Offer Name-4",
  //       createdOn: "29-06-25 / 9:00 AM",
  //       schedule: "24-06-25",
  //       activePeriod: "30-06-25",
  //       status: "Active",
  //       audience: "All PT Clients",
  //       count: 100,
  //     },
  //   ];
  //   setOffers(mockOffers);
  // }, []);

  return (
    <Box className="offer-console-preview-page">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="offer-console-container">
        <Box className="header-section">
          <Typography variant="h5" className="page-title">
            Offer Console - Preview
          </Typography>

          <Box className="header-actions">
            <Box className="search-input-wrapper">
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                value={dateFilter}
                onChange={(newDate) => setDateFilter(newDate)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    placeholder="Select Date"
                    className="filter-select date-picker-input"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <AccessTimeIcon fontSize="small" />
                        </InputAdornment>
                      ),
                      endAdornment: params.InputProps?.endAdornment,
                    }}
                  />
                )}
              />
            </LocalizationProvider>
          </Box>
        </Box>

        <Box className="service-type-filter">
          <FormControl
            variant="outlined"
            size="small"
            className="service-type-dropdown"
          >
            <InputLabel id="service-type-label">Service Type</InputLabel>
            <Select
              labelId="service-type-label"
              id="service-type"
              value={selectedServiceType}
              onChange={(e) => setSelectedServiceType(e.target.value)}
              label="Service Type"
              IconComponent={KeyboardArrowDownIcon}
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              {serviceTypes.map((type) => (
                <MenuItem key={type.id} value={type.id}>
                  {type.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box className="offer-cards-grid">
          <Box className="scroll-container">
            {offers.map((offer, index) => (
              <OfferCard key={index} {...offer} />
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default OfferConsolePreview;
