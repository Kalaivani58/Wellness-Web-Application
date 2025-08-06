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
import CloseIcon from "@mui/icons-material/Close";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { KeyboardArrowDown as KeyboardArrowDownIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import {
  convertDayjsToTimestamp,
  parseAndFormatUTCDateTime,
} from "../../../../../../utils/TimeUtils";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import "./OfferConsolePreview.scss";

interface OfferCardProps {
  name: string;
  createdOn: string;
  lifespan_start: number;
  lifespan_end: number;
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
  isOfferCreated?: boolean;
}

const OfferCard: React.FC<OfferCardProps> = ({
  name,
  createdOn,
  lifespan_start,
  lifespan_end,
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
          <span className="detail-label">Start date</span>
          <span className="detail-colon">:</span>
          <span className="detail-value">
            {parseAndFormatUTCDateTime(lifespan_start).date}
          </span>
        </Box>

        <Box className="detail-item">
          <span className="detail-label">End date</span>
          <span className="detail-colon">:</span>
          <span className="detail-value">
            {parseAndFormatUTCDateTime(lifespan_end).date}
          </span>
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
      {/* <Button className="preview-button" startIcon={<VisibilityIcon />}>
        Preview Offer
      </Button> */}
      {/* <IconButton className="delete-button">
        <DeleteIcon />
      </IconButton> */}
    </Box>
  </Card>
);

const OfferConsolePreview: React.FC<OfferConsolePreviewProps> = ({
  branchId,
  isOfferCreated,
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
        else {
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

  useEffect(() => {
    if (isOfferCreated) {
      setSearchTerm("");
      setDateFilter(null);
      setSelectedServiceType("");
      fetchOffers();
    }
  }, [isOfferCreated]);

  const fetchOffers = ({
    search,
    serviceTypeId,
    date,
  }: { search?: string; serviceTypeId?: string; date?: string } = {}) => {
    const queryParams = new URLSearchParams();
    queryParams.append("branchId", String(branchId));
    queryParams.append("isActive", "true");

    if (search) queryParams.append("search", search);
    if (serviceTypeId) queryParams.append("serviceTypeId", serviceTypeId);
    if (date) queryParams.append("createdDate", date);

    apiGet(`${API.GET_APPROVED_OFFER_LIST_API}?${queryParams.toString()}`)
      .then((res) => {
        const statusCode = res?.status?.code;
        const message = res?.status?.message || "Unknown response";

        if (statusCode === 1000) {
          const rawResults = res?.data?.results || [];

          const transformedOffers: OfferCardProps[] = rawResults.map(
            (item: any) => ({
              name: item.offer_name || "-",
              createdOn: item.created_on || "-",
              lifespan_start: item.lifespan_start,
              lifespan_end: item.lifespan_end,
              activePeriod: item.last_used_date
                ? `Last Used: ${item.last_used_date}`
                : "-",
              status: item.status || "-",
              audience: item.target_audience?.label || "-",
              count: item.usage_count ?? 0,
            })
          );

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
      if (selectedServiceType) params.serviceTypeId = selectedServiceType;
      if (dateFilter)
        params.date = convertDayjsToTimestamp(dateFilter).toString();

      fetchOffers(params);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm, selectedServiceType, dateFilter]);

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
                placeholder="Search"
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <img
                        src={searchGif}
                        alt="search"
                        className="search-icon"
                      />
                    </InputAdornment>
                  ),
                  endAdornment: searchTerm && (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setSearchTerm("")}
                        size="small"
                      >
                        <CloseIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                className="search-input"
              />
            </Box>

            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                value={dateFilter}
                onChange={(newDate) => setDateFilter(newDate)}
                inputFormat="DD/MM/YYYY"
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
            {offers.length > 0 ? (
              offers.map((offer, index) => <OfferCard key={index} {...offer} />)
            ) : (
              <Typography variant="body1" className="no-offer-message">
                No offers to display
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default OfferConsolePreview;
