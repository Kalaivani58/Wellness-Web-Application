import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  CircularProgress,
  InputAdornment,
} from "@mui/material";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import FilterListIcon from "@mui/icons-material/FilterList";
import AddIcon from "@mui/icons-material/Add";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CategoryIcon from "@mui/icons-material/Category";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SendIcon from "@mui/icons-material/Send";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import { convertDayjsToTimestamp } from "../../../../../../utils/TimeUtils";

import "./OfferBuilderPage.scss";

import FlatDiscountSection from "./FlatDiscountSection/FlatDiscountSection";
import WalletPointsSection from "./WalletPointsSection/WalletPointsSection";
import VoucherSection from "./VoucherSection/VoucherSection";
import GoodiesSection from "./GoodiesSection/GoodiesSection";
import ExtensionSection from "./ExtensionSection/ExtensionSection";
import PlanPricing from "./PlanPricing/PlanPricing";

import { apiGet, apiPost } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";

interface Offer {
  id: number;
  service: {
    id: number;
    name: string;
  };
  type: string;
  offerType: string;
  offerCode: string;
  offerName: string;
  createdOn: string;
  initiatedBy: string;
  offerLifeSpan?: {
    start: string | null;
    end: string | null;
  };
  status: string;
}

interface ServiceType {
  id: number;
  name: string;
}

interface TargetAudience {
  id: number;
  service_name: string;
  value: string;
  label: string;
}

interface OfferBuilderPageProps {
  branchId: number;
}

const OfferBuilderPage: React.FC<OfferBuilderPageProps> = ({ branchId }) => {
  const [serviceType, setServiceType] = useState<{ id: number; name: string }>({
    id: 0,
    name: "",
  });
  const [audience, setAudience] = useState("");
  const [offerType, setOfferType] = useState("");
  const [offerPurpose, setOfferPurpose] = useState("");
  const [tableStatusFilter, setTableStatusFilter] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortFilter, setSortFilter] = useState("");
  const [offerUsedFilter, setOfferUsedFilter] = useState("");
  const [tableDateFilter, setTableDateFilter] = useState<Dayjs | null>(null);
  const [tableDateTimestamp, setTableDateTimestamp] = useState<number | null>(
    null
  );

  const [serviceTypeFilter, setServiceTypeFilter] = useState("");

  const [openValueRulesDialog, setOpenValueRulesDialog] = useState(false);
  const [selectedValueRulesTab, setSelectedValueRulesTab] =
    useState("planPricing");

  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [loadingServiceOptions, setLoadingServiceOptions] = useState(false);
  const [serviceOptionsFetched, setServiceOptionsFetched] = useState(false);

  const [targetAudienceOptions, setTargetAudienceOptions] = useState<
    TargetAudience[]
  >([]);
  const [loadingTargetAudienceOptions, setLoadingTargetAudienceOptions] =
    useState(false);
  const [targetAudienceOptionsFetched, setTargetAudienceOptionsFetched] =
    useState(false);

  const [loadingOffers, setLoadingOffers] = useState<boolean>(false);

  const [page, setPage] = useState<number>(0);
  const [totalOffers, setTotalOffers] = useState<number>(0);
  const [count, setCount] = useState<number>(0);
  const [hasMore, setHasMore] = useState(true);

  const [offers, setOffers] = useState<Offer[]>([]);
  const [generatedOffer, setGeneratedOffer] = useState<{
    code: string;
    name: string;
  } | null>(null);
  const [isOfferGenerated, setIsOfferGenerated] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const [selectedOfferType, setSelectedOfferType] = useState("");
  const [tableOfferType, setTableOfferType] = useState("");
  const [tableServiceType, setTableServiceType] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const [isEditingOfferName, setIsEditingOfferName] = useState(false);
  const [editedOfferName, setEditedOfferName] = useState("");

  const [isEditingOfferCode, setIsEditingOfferCode] = useState(false);
  const [editedOfferCode, setEditedOfferCode] = useState("");

  const offerTypeTabMapping = useMemo(() => {
    return {
      discount_percent: "planPricing",
      discount_flat: "flatDiscount",
      voucher: "vouchers",
      wallet_points: "walletPoints",
      goodie: "goodiesMerchandise",
      extension: "extension",
    };
  }, []);

  const offerTypes = ["Extension", "Discount", "Voucher", "Wallet", "Goodie"];

  const isPreSalesService = useMemo(() => {
    return (
      serviceTypes
        .find((option) => option.name === serviceType)
        ?.name.toLowerCase() === "pre sales"
    );
  }, [serviceType, serviceTypes]);

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const fetchServiceTypes = (branchId: number, moduleType: string) => {
    if (serviceOptionsFetched) return;

    setLoadingServiceOptions(true);
    const url = API.get_service_types_api(branchId, moduleType);

    apiGet(url)
      .then((response) => {
        if (response?.status?.code === 1000 && Array.isArray(response.data)) {
          setServiceTypes(
            response.data.map((item: any) => ({
              id: item.id,
              name: item.name,
            }))
          );
          setServiceOptionsFetched(true);
        } else {
          setServiceTypes([]);
          console.warn("Failed to load service types:", response);
        }
      })
      .catch((err) => {
        console.error("Error fetching service types:", err);
        setServiceTypes([]);
      })
      .finally(() => {
        setLoadingServiceOptions(false);
      });
  };

  useEffect(() => {
    if (branchId) {
      fetchServiceTypes(branchId, "offer");
      fetchOffersList(0, { branchId });
    }
    setTargetAudienceOptions([
      {
        id: 1,
        service_name: "Pre Sale",
        value: "all-leads-1m",
        label: "All leads (1 Month)",
      },
      {
        id: 2,
        service_name: "Pre Sale",
        value: "all-leads-3m",
        label: "All leads (3 Months)",
      },
      {
        id: 3,
        service_name: "Pre Sale",
        value: "all-leads-6m",
        label: "All leads (6 Months)",
      },
      {
        id: 4,
        service_name: "Pre Sale",
        value: "all-leads-12m",
        label: "All leads (12 Months)",
      },
      {
        id: 5,
        service_name: "Pre Sale",
        value: "lost-customer",
        label: "Lost Customer",
      },

      {
        id: 6,
        service_name: "Membership Renewal",
        value: "early-renewal-1m",
        label: "Early renewal (1 Month)",
      },
      {
        id: 7,
        service_name: "Membership Renewal",
        value: "early-renewal-3m",
        label: "Early renewal (3 Months)",
      },
      {
        id: 8,
        service_name: "Membership Renewal",
        value: "early-renewal-6m",
        label: "Early renewal (6 Months)",
      },
      {
        id: 9,
        service_name: "Membership Renewal",
        value: "early-renewal-12m",
        label: "Early renewal (12 Months)",
      },
      {
        id: 10,
        service_name: "Membership Renewal",
        value: "renewal-1m",
        label: "Renewal (1 Month)",
      },
      {
        id: 11,
        service_name: "Membership Renewal",
        value: "renewal-3m",
        label: "Renewal (3 Months)",
      },
      {
        id: 12,
        service_name: "Membership Renewal",
        value: "renewal-6m",
        label: "Renewal (6 Months)",
      },
      {
        id: 13,
        service_name: "Membership Renewal",
        value: "renewal-12m",
        label: "Renewal (12 Months)",
      },

      {
        id: 14,
        service_name: "PT Renewal",
        value: "pt-early-renewal-1m",
        label: "PT early renewal (1 Month)",
      },
      {
        id: 15,
        service_name: "PT Renewal",
        value: "pt-early-renewal-3m",
        label: "PT early renewal (3 Months)",
      },
      {
        id: 16,
        service_name: "PT Renewal",
        value: "pt-early-renewal-6m",
        label: "PT early renewal (6 Months)",
      },
      {
        id: 17,
        service_name: "PT Renewal",
        value: "pt-early-renewal-12m",
        label: "PT early renewal (12 Months)",
      },
      {
        id: 18,
        service_name: "PT Renewal",
        value: "pt-renewal-1m",
        label: "PT renewal (1 Month)",
      },
      {
        id: 19,
        service_name: "PT Renewal",
        value: "pt-renewal-3m",
        label: "PT renewal (3 Months)",
      },
      {
        id: 20,
        service_name: "PT Renewal",
        value: "pt-renewal-6m",
        label: "PT renewal (6 Months)",
      },
      {
        id: 21,
        service_name: "PT Renewal",
        value: "pt-renewal-12m",
        label: "PT renewal (12 Months)",
      },

      {
        id: 22,
        service_name: "PT Session",
        value: "new-member",
        label: "New Member",
      },
      {
        id: 23,
        service_name: "PT Session",
        value: "no-pt-history",
        label: "No PT History",
      },

      {
        id: 24,
        service_name: "Classes",
        value: "new-class",
        label: "New Class",
      },
      {
        id: 25,
        service_name: "Classes",
        value: "class-pt-attendees",
        label: "Class PT Attendees",
      },

      {
        id: 26,
        service_name: "Campaign",
        value: "all-active-members",
        label: "All Active Members",
      },
      {
        id: 27,
        service_name: "Campaign",
        value: "lapsed-members",
        label: "Lapsed Members",
      },

      {
        id: 28,
        service_name: "Feedback",
        value: "recent-pt-or-class-completed",
        label: "Recent PT or Class Completed",
      },
      {
        id: 29,
        service_name: "Feedback",
        value: "members-with-complaints",
        label: "Members with Complaints",
      },

      {
        id: 30,
        service_name: "Survey",
        value: "survey-all-active-members",
        label: "All Active Members",
      },
      {
        id: 31,
        service_name: "Survey",
        value: "survey-new-members",
        label: "New Members",
      },
      {
        id: 32,
        service_name: "Survey",
        value: "survey-class-or-pt-attendees",
        label: "Class or PT Attendees",
      },
    ]);
  }, [branchId]);

  const fetchTargetAudienceOptions = useCallback(async () => {
    if (targetAudienceOptionsFetched) {
      return; // Data already fetched, no need to call API again
    }
    setLoadingTargetAudienceOptions(true);
    try {
      const hardcodedOptions: DropdownOption[] = [
        { id: "all_users", name: "All Users" },
        { id: "new_users", name: "New Users" },
        { id: "existing_users", name: "Existing Users" },
        { id: "membership_renewal", name: "Membership Renewal" },
      ];
      setTargetAudienceOptions(hardcodedOptions);

      setTargetAudienceOptionsFetched(true);
    } catch (error) {
      console.error("Failed to fetch target audiences:", error);
      setTargetAudienceOptions([]);
    } finally {
      setLoadingTargetAudienceOptions(false);
    }
  }, [targetAudienceOptionsFetched]);

  const handleGenerateOffer = (offerData: {
    service_type: string;
    offer_type: string;
    target_audience: string;
    purpose: string;
  }) => {
    apiPost(API.GENERATE_OFFER_CODE_API, offerData)
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Offer generated successfully", "success");
          setIsOfferGenerated(true);
          setGeneratedOffer({
            code: data.data.code,
            name: data.data.name,
          });
          setEditedOfferCode(data.data.code);
          setEditedOfferName(data.data.name);
          setSelectedOfferType(offerData.offer_type);
        } else {
          setIsOfferGenerated(false);
          throw new Error(
            data.status.message ||
              "Unexpected error occurred while generating offer"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to generate offer. Please try again.", "error");
        setIsOfferGenerated(false);
      });
  };

  const handleEditOfferDetails = () => {
    if (generatedOffer) {
      setIsEditingOfferName(true);
      setIsEditingOfferCode(true);
      setEditedOfferName(generatedOffer.name);
      setEditedOfferCode(generatedOffer.code);
    }
  };

  const handleSaveOfferDetails = () => {
    if (generatedOffer && editedOfferName.trim() && editedOfferCode.trim()) {
      setGeneratedOffer({
        code: editedOfferCode.trim(),
        name: editedOfferName.trim(),
      });
      setIsEditingOfferName(false);
      setIsEditingOfferCode(false);
      showAlert("Offer details updated successfully", "success");
    }
  };

  const handleCancelEditOfferDetails = () => {
    setIsEditingOfferName(false);
    setIsEditingOfferCode(false);
    // Reset to the last saved generated offer details
    if (generatedOffer) {
      setEditedOfferName(generatedOffer.name);
      setEditedOfferCode(generatedOffer.code);
    }
  };

  const fetchOffersList = (
    requestedPage: number,
    {
      status,
      offerCode,
      offerType,
      serviceId,
      branchId,
      createdDate,
    }: {
      status?: string;
      offerCode?: string;
      offerType?: string;
      serviceId?: number;
      branchId?: number;
      createdDate?: string;
    } = {},
    limit: number = 10
  ) => {
    if (loadingOffers || !hasMore) return;
    setLoadingOffers(true);

    const offset = requestedPage * limit;

    const queryParams = new URLSearchParams();
    queryParams.append("limit", String(limit));
    queryParams.append("offset", String(offset));

    if (status) queryParams.append("status", status.toLowerCase());
    if (offerCode) queryParams.append("offer_code", offerCode);
    if (offerType) queryParams.append("offer_type", offerType.toLowerCase());
    if (serviceId !== undefined)
      queryParams.append("service_id", String(serviceId));
    if (branchId !== undefined)
      queryParams.append("branch_id", String(branchId));
    if (createdDate) queryParams.append("created_date", createdDate);

    const url = `${API.GET_OFFERS_LIST_API}?${queryParams.toString()}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const { results, total, count } = response?.data;

          const transformedOffers: Offer[] = results.map((item: any) => ({
            id: item.id,
            service: {
              id: 0,
              name: item.service || "-",
            },
            type: item.type || "-",
            offerType: item.offer_type || "-",
            offerCode: item.offer_code || "-",
            offerName: item.offer_name || "-",
            createdOn: item.created_on || "-",
            initiatedBy: item.initiated_by || "-",
            offerLifeSpan: item.offer_life_span
              ? {
                  start: item.offer_life_span.start || null,
                  end: item.offer_life_span.end || null,
                }
              : undefined,
            status: item.status || "-",
          }));

          setOffers((prev) =>
            requestedPage > 0
              ? [...prev, ...transformedOffers]
              : transformedOffers
          );

          setPage(requestedPage);
          setTotalOffers(total);
          setCount(count);

          if (results.length < limit) setHasMore(false);
        } else {
          setOffers((prev) => (prev.length ? prev : []));
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setOffers((prev) => (prev.length ? prev : []));
        showAlert(
          "Error occurred while fetching offers. Please try again later.",
          "error"
        );
      })
      .finally(() => {
        setLoadingOffers(false);
      });
  };

  const handleOpenValueRulesDialog = () => {
    const tabToOpen = offerTypeTabMapping[selectedOfferType] || "planPricing";
    setSelectedValueRulesTab(tabToOpen);
    setOpenValueRulesDialog(true);
  };

  const handleCloseValueRulesDialog = () => {
    setOpenValueRulesDialog(false);
    setSelectedValueRulesTab("planPricing");
  };

  const handleValueRulesTabChange = (tab: string) => {
    setSelectedValueRulesTab(tab);
  };

  // useEffect(() => {
  //   const params: any = {};

  //   if (tableOfferType) params.offerType = tableOfferType;
  //   if (tableServiceType) params.serviceId = tableServiceType.id;
  //   if (tableStatusFilter) params.status = tableStatusFilter;
  //   if (tableDateTimestamp) params.createdDate = tableDateTimestamp.toString();

  //   if (Object.keys(params).length > 0) {
  //     fetchOffersList(0, params);
  //   }
  // }, [tableOfferType, tableServiceType, tableStatusFilter, tableDateTimestamp]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const params: any = {};

      if (tableOfferType) params.offerType = tableOfferType;
      if (tableServiceType) params.serviceId = tableServiceType.id;
      if (tableStatusFilter) params.status = tableStatusFilter;
      if (tableDateTimestamp)
        params.createdDate = tableDateTimestamp.toString();

      // 🔹 Add search filter only if user typed something
      if (searchTerm.trim() !== "") {
        params.offerCode = searchTerm.trim();
      }

      // Call API even if no params (to fetch all offers)
      fetchOffersList(0, params);
      setPage(0);
      setHasMore(true);
    }, 100);

    return () => clearTimeout(delayDebounce);
  }, [
    tableOfferType,
    tableServiceType,
    tableStatusFilter,
    tableDateTimestamp,
    searchTerm,
  ]);

  return (
    <Box className="page-wrapper">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="offer-builder-main-card">
        <CardContent>
          <Typography variant="h5" className="offer-builder-title">
            Offer Builder
          </Typography>

          <Box className="input-section-flex">
            <Box className="input-row-flex">
              <FormControl
                variant="outlined"
                className="offer-dropdown input-flex-item"
              >
                <InputLabel>Select Service</InputLabel>
                <Select
                  value={serviceType.id ? serviceType.id.toString() : ""}
                  onChange={(e) => {
                    const selectedId = Number(e.target.value);
                    const selectedService = serviceTypes.find(
                      (s) => s.id === selectedId
                    );
                    if (selectedService) {
                      setServiceType({
                        id: selectedService.id,
                        name: selectedService.name,
                      });
                    }
                  }}
                  label="Select Service"
                  IconComponent={KeyboardArrowDownIcon}
                  onOpen={() => fetchServiceTypes(branchId, "offer")}
                  disabled={loadingServiceOptions}
                >
                  {loadingServiceOptions ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} /> Loading...
                    </MenuItem>
                  ) : (
                    serviceTypes.map((option) => (
                      <MenuItem key={option.id} value={option.id.toString()}>
                        {option.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>

              <FormControl
                variant="outlined"
                className="offer-dropdown input-flex-item"
              >
                <InputLabel>Offer Type</InputLabel>

                <Select
                  value={offerType}
                  onChange={(e) => setOfferType(e.target.value)}
                  label="Offer Type"
                  IconComponent={KeyboardArrowDownIcon}
                >
                  {offerTypes.map((type, index) => (
                    <MenuItem key={index} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box className="input-row-flex">
              <FormControl
                variant="outlined"
                className="offer-dropdown input-flex-item"
              >
                <InputLabel>Target Audience</InputLabel>
                <Select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  label="Target Audience"
                  IconComponent={KeyboardArrowDownIcon}
                  onOpen={fetchTargetAudienceOptions}
                  disabled={loadingTargetAudienceOptions}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>

                  {loadingTargetAudienceOptions ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} /> Loading...
                    </MenuItem>
                  ) : (
                    targetAudienceOptions
                      .filter(
                        (option) =>
                          option.service_name === serviceType?.name
                      ) 
                      .map((option) => (
                        <MenuItem
                          key={option.id}
                          value={JSON.stringify({
                            id: option.id,
                            label: option.label,
                          })}
                        >
                          {option.label}
                        </MenuItem>
                      ))
                  )}
                </Select>
              </FormControl>

              {/* Offer Purpose Text Field and Generate Offer Button */}
              <Box className="offer-purpose-and-button-group input-flex-item">
                <TextField
                  label="Offer Purpose"
                  value={offerPurpose}
                  onChange={(e) => setOfferPurpose(e.target.value)}
                  variant="outlined"
                  className="offer-text-field"
                />
                <Button
                  variant="contained"
                  className={`generate-offer-button ${
                    isOfferGenerated ? "disabled-offer" : ""
                  }`}
                  startIcon={<AddIcon />}
                  disabled={isOfferGenerated}
                  onClick={() =>
                    handleGenerateOffer({
                      service_type: "pre-sale",
                      offer_type: "discount",
                      target_audience: "all-leads-1m",
                      purpose: "promotion",
                    })
                  }
                >
                  Generate Offer
                </Button>
              </Box>
            </Box>
          </Box>

          <Box className="offer-table-container">
            <TableContainer
              component={Paper}
              className="custom-table-container"
            >
              <Table aria-label="offer table">
                <TableHead className="custom-table-header">
                  <TableRow>
                    <TableCell className="drag-handle-cell"></TableCell>
                    <TableCell>Offer Code</TableCell>
                    <TableCell>Offer Name</TableCell>
                    <TableCell>Edit / Recreate</TableCell>
                    <TableCell>Offer Type</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody className="custom-table-body">
                  {generatedOffer ? (
                    <TableRow>
                      <TableCell>
                        <Box component="span" className="drag-handle-icon">
                          ⋮⋮⋮
                        </Box>
                      </TableCell>
                      <TableCell className="offer-code-cell">
                        {isEditingOfferCode ? (
                          <TextField
                            value={editedOfferCode}
                            onChange={(e) => setEditedOfferCode(e.target.value)}
                            variant="outlined"
                            size="small"
                            autoFocus
                            fullWidth
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                handleSaveOfferDetails();
                              }
                              if (e.key === "Escape") {
                                handleCancelEditOfferDetails();
                              }
                            }}
                          />
                        ) : (
                          generatedOffer.code
                        )}
                      </TableCell>
                      <TableCell>
                        {isEditingOfferName ? (
                          <TextField
                            value={editedOfferName}
                            onChange={(e) => setEditedOfferName(e.target.value)}
                            variant="outlined"
                            size="small"
                            autoFocus
                            fullWidth
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                handleSaveOfferDetails();
                              }
                              if (e.key === "Escape") {
                                handleCancelEditOfferDetails();
                              }
                            }}
                          />
                        ) : (
                          generatedOffer.name
                        )}
                      </TableCell>
                      <TableCell>
                        {isEditingOfferName || isEditingOfferCode ? (
                          <>
                            <IconButton
                              size="small"
                              className="action-icon-button"
                              onClick={handleSaveOfferDetails}
                              color="primary"
                            >
                              <CheckIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              className="action-icon-button"
                              onClick={handleCancelEditOfferDetails}
                              color="secondary"
                            >
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </>
                        ) : (
                          <>
                            <IconButton
                              size="small"
                              className="action-icon-button"
                              onClick={handleEditOfferDetails}
                            >
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              className="action-icon-button"
                            >
                              <AutorenewOutlinedIcon fontSize="small" />
                            </IconButton>
                          </>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box className="discount-chip">Extension</Box>{" "}
                        {/* You can pass type separately if needed */}
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No offers generated yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Bottom Action Buttons */}
            <Box className="bottom-actions">
              <Button
                variant="contained"
                className="styled-button"
                startIcon={<AddIcon />}
                onClick={handleOpenValueRulesDialog}
                disabled={!isOfferGenerated} // Disable until an offer is generated
              >
                Value & Rules
              </Button>

              <Button
                variant="contained"
                className="styled-button"
                startIcon={<SendIcon />}
              >
                Send For Approval
              </Button>
            </Box>
          </Box>

          <Box className="offer-utilization-data">
            <Box className="content-card">
              <Box className="filters-row">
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

                <Box className="dropdown-group">
                  <FormControl size="small" className="filter-dropdown">
                    <Select
                      value={tableOfferType}
                      onChange={(e) => {
                        const selectedValue = e.target.value;
                        setTableOfferType(selectedValue);
                        setPage(0);
                        setHasMore(true);
                      }}
                      displayEmpty
                      renderValue={(selected) => {
                        if (!selected) {
                          return (
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <CategoryIcon />
                              <Typography variant="body2">
                                Offer Type
                              </Typography>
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
                      value={tableDateFilter}
                      onChange={(newDate) => {
                        setTableDateFilter(newDate);

                        if (newDate) {
                          const unixTimestamp =
                            convertDayjsToTimestamp(newDate);
                          setTableDateTimestamp(unixTimestamp);
                        } else {
                          setTableDateTimestamp(null);
                        }

                        setPage(0);
                        setHasMore(true);
                      }}
                      inputFormat="DD/MM/YYYY"
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          size="small"
                          className="date-picker-input"
                          inputProps={{
                            ...params.inputProps,
                            placeholder: "Created On",
                          }}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <InputAdornment position="start">
                                <AccessTimeIcon fontSize="small" />
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>

                  <FormControl size="small" className="filter-dropdown">
                    <Select
                      value={
                        tableServiceType ? String(tableServiceType.id) : ""
                      }
                      onChange={(e) => {
                        const selected = serviceTypes.find(
                          (option) => String(option.id) === e.target.value
                        );
                        if (selected) {
                          setTableServiceType({
                            id: selected.id,
                            name: selected.name,
                          });
                        }
                        setPage(0);
                        setHasMore(true);
                      }}
                      displayEmpty
                      renderValue={() => (
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <CategoryIcon fontSize="small" />
                          <Typography variant="body2">
                            {tableServiceType
                              ? tableServiceType.name
                              : "Service Type"}
                          </Typography>
                        </Box>
                      )}
                      disabled={loadingServiceOptions}
                    >
                      {serviceTypes.map((option) => (
                        <MenuItem key={option.id} value={String(option.id)}>
                          {option.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl size="small" className="filter-dropdown">
                    <Select
                      value={tableStatusFilter}
                      onChange={(e) => {
                        const selectedStatus = e.target.value;
                        setTableStatusFilter(selectedStatus);
                        setPage(0);
                        setHasMore(true);
                      }}
                      displayEmpty
                      renderValue={(selected) => {
                        if (!selected) {
                          return (
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <FilterListIcon fontSize="small" />
                              <Typography variant="body2">Status</Typography>
                            </Box>
                          );
                        }
                        return selected;
                      }}
                    >
                      <MenuItem value="Approved">Approved</MenuItem>
                      <MenuItem value="Pending">Pending</MenuItem>
                      <MenuItem value="Rejected">Rejected</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              <TableContainer
                component={Paper}
                className="table-container"
                onScroll={(e) => {
                  const target = e.currentTarget;
                  if (
                    target.scrollTop + target.clientHeight >=
                    target.scrollHeight - 10
                  ) {
                    // When user scrolls to bottom → fetch next page
                    fetchOffersList(page + 1);
                  }
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>S.No</TableCell>
                      <TableCell>Service</TableCell>
                      <TableCell>Target Audience</TableCell>
                      <TableCell>Offer Type</TableCell>
                      <TableCell>Offer Code</TableCell>
                      <TableCell>Offer Name</TableCell>
                      <TableCell>Created On</TableCell>
                      <TableCell>Initiated By</TableCell>
                      <TableCell>Offer Life Span</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {offers.map((offer, index) => (
                      <TableRow key={offer.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{offer.service.name}</TableCell>
                        <TableCell>{offer.type}</TableCell>
                        <TableCell>{offer.offerType}</TableCell>
                        <TableCell>{offer.offerCode}</TableCell>
                        <TableCell>{offer.offerName}</TableCell>
                        <TableCell>{offer.createdOn}</TableCell>
                        <TableCell>{offer.initiatedBy}</TableCell>
                        <TableCell>
                          {offer.offerLifeSpan
                            ? `${offer.offerLifeSpan.start ?? "-"} --- ${
                                offer.offerLifeSpan.end ?? "-"
                              }`
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Box
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            gap={1}
                          >
                            <span
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                backgroundColor:
                                  offer.status === "Approved"
                                    ? "green"
                                    : offer.status === "Pending"
                                    ? "orange"
                                    : "red",
                              }}
                            />
                            {offer.status}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Dialog
        open={openValueRulesDialog}
        onClose={handleCloseValueRulesDialog}
        maxWidth="md"
        fullWidth
        className="value-rules-dialog"
      >
        <DialogTitle className="value-rules-dialog-title">
          <Typography variant="h6">Value & Rules</Typography>
          <IconButton
            aria-label="close"
            onClick={handleCloseValueRulesDialog}
            className="close-button"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent className="value-rules-dialog-content">
          <Box className="left-panel">
            <Button
              className={`nav-button ${
                selectedValueRulesTab === "planPricing" ? "active" : ""
              }`}
              onClick={() => handleValueRulesTabChange("planPricing")}
              disabled={
                !isOfferGenerated ||
                !isPreSalesService ||
                offerType !== "discount_percent"
              }
            >
              Plan Pricing & AI Discount Configuration
            </Button>
            <Button
              className={`nav-button ${
                selectedValueRulesTab === "flatDiscount" ? "active" : ""
              }`}
              onClick={() => handleValueRulesTabChange("flatDiscount")}
              disabled={offerType !== "discount_flat" && isOfferGenerated}
            >
              Flat % Discount
            </Button>
            <Button
              className={`nav-button ${
                selectedValueRulesTab === "walletPoints" ? "active" : ""
              }`}
              onClick={() => handleValueRulesTabChange("walletPoints")}
              disabled={offerType !== "wallet_points" && isOfferGenerated}
            >
              Wallet Points
            </Button>
            <Button
              className={`nav-button ${
                selectedValueRulesTab === "vouchers" ? "active" : ""
              }`}
              onClick={() => handleValueRulesTabChange("vouchers")}
              disabled={offerType !== "voucher" && isOfferGenerated}
            >
              Vouchers
            </Button>
            <Button
              className={`nav-button ${
                selectedValueRulesTab === "goodiesMerchandise" ? "active" : ""
              }`}
              onClick={() => handleValueRulesTabChange("goodiesMerchandise")}
              disabled={offerType !== "goodie" && isOfferGenerated}
            >
              Goodies / Merchandise
            </Button>
            <Button
              className={`nav-button ${
                selectedValueRulesTab === "extension" ? "active" : ""
              }`}
              onClick={() => handleValueRulesTabChange("extension")}
              disabled={offerType !== "extension" && isOfferGenerated}
            >
              Extension
            </Button>
          </Box>

          <Box className="panel-divider" />

          {/* Right Panel: Content based on selected Value & Rules Tab */}
          <Box className="right-panel">
            {selectedValueRulesTab === "planPricing" && <PlanPricing />}
            {selectedValueRulesTab === "flatDiscount" && (
              <FlatDiscountSection />
            )}
            {selectedValueRulesTab === "walletPoints" && (
              <WalletPointsSection />
            )}
            {selectedValueRulesTab === "vouchers" && <VoucherSection />}
            {selectedValueRulesTab === "goodiesMerchandise" && (
              <GoodiesSection />
            )}
            {selectedValueRulesTab === "extension" && <ExtensionSection />}
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default OfferBuilderPage;
