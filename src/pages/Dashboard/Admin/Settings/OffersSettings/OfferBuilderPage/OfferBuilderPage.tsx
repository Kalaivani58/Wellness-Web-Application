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

import AddIcon from "@mui/icons-material/Add";
import SortIcon from "@mui/icons-material/Sort";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CategoryIcon from "@mui/icons-material/Category";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SendIcon from "@mui/icons-material/Send";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";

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

interface DropdownOption {
  id: string | number;
  name: string;
}

interface OfferBuilderPageProps {
  branchId: number;
}

const OfferBuilderPage: React.FC<OfferBuilderPageProps> = ({branchId}) => {
  const [service, setService] = useState("");
  const [audience, setAudience] = useState("");
  const [offerType, setOfferType] = useState("");
  const [offerPurpose, setOfferPurpose] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortFilter, setSortFilter] = useState("");
  const [offerUsedFilter, setOfferUsedFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
  const [serviceTypeFilter, setServiceTypeFilter] = useState("");

  const [openValueRulesDialog, setOpenValueRulesDialog] = useState(false);
  const [selectedValueRulesTab, setSelectedValueRulesTab] =
    useState("planPricing");

  const [serviceOptions, setServiceOptions] = useState<DropdownOption[]>([]);
  const [loadingServiceOptions, setLoadingServiceOptions] = useState(false);
  const [serviceOptionsFetched, setServiceOptionsFetched] = useState(false);

  const [offerTypeOptions, setOfferTypeOptions] = useState<DropdownOption[]>(
    []
  );
  const [loadingOfferTypeOptions, setLoadingOfferTypeOptions] = useState(false);
  const [offerTypeOptionsFetched, setOfferTypeOptionsFetched] = useState(false);
  const [targetAudienceOptions, setTargetAudienceOptions] = useState<
    DropdownOption[]
  >([]);
  const [loadingTargetAudienceOptions, setLoadingTargetAudienceOptions] =
    useState(false);
  const [targetAudienceOptionsFetched, setTargetAudienceOptionsFetched] =
    useState(false);

  const [offers, setOffers] = useState<Offer[]>([]);
  const [generatedOffer, setGeneratedOffer] = useState<{
    code: string;
    name: string;
  } | null>(null);
  const [isOfferGenerated, setIsOfferGenerated] = useState(false);
  const [loadingOffers, setLoadingOffers] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");


  const [selectedOfferType, setSelectedOfferType] = useState("");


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

  const isPreSalesService = useMemo(() => {
    return serviceOptions.find(option => String(option.id) === service)?.name.toLowerCase() === "pre sales";
  }, [service, serviceOptions]);

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };
  const fetchServiceOptions = (branchId: number, moduleType: string) => {
    if (serviceOptionsFetched) return;

    setLoadingServiceOptions(true);
    const url = API.get_service_types_api(branchId, moduleType);

    apiGet(url)
      .then((response) => {
        if (response?.status?.code === 1000 && Array.isArray(response.data)) {
          setServiceOptions(
            response.data.map((item: any) => ({
              id: item.id,
              name: item.name,
            }))
          );
          setServiceOptionsFetched(true);
        } else {
          setServiceOptions([]);
          console.warn("Failed to load service types:", response);
        }
      })
      .catch((err) => {
        console.error("Error fetching service types:", err);
        setServiceOptions([]);
      })
      .finally(() => {
        setLoadingServiceOptions(false);
      });
  };

  useEffect(() => {
    if (branchId) {
      fetchServiceOptions(branchId, "offer");
    }
  }, [branchId]);

  const fetchOfferTypeOptions = useCallback(async () => {
    if (offerTypeOptionsFetched) {
      return;
    }
    setLoadingOfferTypeOptions(true);
    try {
      const hardcodedOptions: DropdownOption[] = [
        { id: "discount_percent", name: "% Discount" },
        { id: "discount_flat", name: "Flat % Discount" },
        { id: "voucher", name: "Voucher" },
        { id: "wallet_points", name: "Wallet Points" },
        { id: "goodie", name: "Goodie" },
        { id: "extension", name: "Extensions" },
      ];
      setOfferTypeOptions(hardcodedOptions);

      setOfferTypeOptionsFetched(true);
    } catch (error) {
      console.error("Failed to fetch offer types:", error);
      setOfferTypeOptions([]);
    } finally {
      setLoadingOfferTypeOptions(false);
    }
  }, [offerTypeOptionsFetched]);

  const fetchTargetAudienceOptions = useCallback(async () => {
    if (targetAudienceOptionsFetched) {
      return; 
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

  useEffect(() => {
    if (!branchId) {
      return;
    }

    const queryParams = new URLSearchParams();
    if (searchTerm) {
      queryParams.append("search", searchTerm);
    }
    if (serviceTypeFilter) {
      queryParams.append("service_type_id", serviceTypeFilter);
    }
    if (dateFilter && dayjs.isDayjs(dateFilter)) {
      queryParams.append("created_date", dateFilter.format("YYYY-MM-DD"));
    }
    if (offerUsedFilter) {
      queryParams.append("offer_code", offerUsedFilter);
    }

    queryParams.append("branch_id", branchId.toString());

    setLoadingOffers(true);
    apiGet(`${API.GET_OFFER_LIST_API}?${queryParams.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          setOffers(res.data);
        } else {
          setOffers([]);
          console.warn("API returned no data or an error for offers:", res);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch offers:", error);
        setOffers([]); 
      })
      .finally(() => {
        setLoadingOffers(false); 
      });
  }, [branchId, searchTerm, serviceTypeFilter, dateFilter, offerUsedFilter]); 

  const uniqueOfferCodes = useMemo(() => {
    return Array.from(new Set(offers.map((offer) => offer.offerCode)));
  }, [offers]); 

  const sortedOffers = useMemo(() => {
    let currentOffers = [...offers]; 
    if (sortFilter === "offerNameAsc") {
      currentOffers.sort((a, b) => a.offerName.localeCompare(b.offerName));
    } else if (sortFilter === "offerNameDesc") {
      currentOffers.sort((a, b) => b.offerName.localeCompare(a.offerName));
    }
    return currentOffers;
  }, [offers, sortFilter]);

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

    if (generatedOffer) {
      setEditedOfferName(generatedOffer.name);
      setEditedOfferCode(generatedOffer.code);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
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
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  label="Select Service"
                  IconComponent={KeyboardArrowDownIcon}
                  onOpen={fetchServiceOptions} 
                  disabled={loadingServiceOptions} 
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {loadingServiceOptions ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} /> Loading...
                    </MenuItem>
                  ) : (
           
                    serviceOptions.map((option) => (
                      <MenuItem key={option.id} value={String(option.id)}>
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
                  onOpen={fetchOfferTypeOptions}
                  disabled={loadingOfferTypeOptions}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {loadingOfferTypeOptions ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} /> Loading...
                    </MenuItem>
                  ) : (
                    offerTypeOptions.map((option) => (
                      <MenuItem key={option.id} value={String(option.id)}>
                        {option.name}
                      </MenuItem>
                    ))
                  )}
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
                 
                    targetAudienceOptions.map((option) => (
                      <MenuItem key={option.id} value={String(option.id)}>
                        {option.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>

            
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
                      service_type: "",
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
                              if (e.key === 'Enter') {
                                handleSaveOfferDetails();
                              }
                              if (e.key === 'Escape') {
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
                              if (e.key === 'Enter') {
                                handleSaveOfferDetails();
                              }
                              if (e.key === 'Escape') {
                                handleCancelEditOfferDetails();
                              }
                            }}
                          />
                        ) : (
                          generatedOffer.name
                        )}
                      </TableCell>
                      <TableCell>
                        {(isEditingOfferName || isEditingOfferCode) ? (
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
                            <IconButton size="small" className="action-icon-button">
                              <AutorenewOutlinedIcon fontSize="small" />
                            </IconButton>
                          </>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box className="discount-chip">Extension</Box>{" "}
               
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

            <Box className="bottom-actions">
              <Button
                variant="contained"
                className="styled-button"
                startIcon={<AddIcon />}
                onClick={handleOpenValueRulesDialog}
                disabled={!isOfferGenerated} 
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
                    placeholder="Search Offers"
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
                      value={sortFilter}
                      onChange={(e) => setSortFilter(e.target.value)}
                      displayEmpty
                      renderValue={() => (
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <SortIcon fontSize="small" />
                          <Typography variant="body2" color="textSecondary">
                            Sort
                          </Typography>
                        </Box>
                      )}
                    >
                      <MenuItem value="">
                        <em>None</em>
                      </MenuItem>
                      <MenuItem value="offerNameAsc">Offer Name (A-Z)</MenuItem>
                      <MenuItem value="offerNameDesc">
                        Offer Name (Z-A)
                      </MenuItem>
                    </Select>
                  </FormControl>

        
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
                                <AccessTimeIcon fontSize="small" />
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
                          <CategoryIcon fontSize="small" />
                          <Typography variant="body2" color="textSecondary">
                 
                            {serviceTypeFilter
                              ? serviceOptions.find(
                                  (s) => String(s.id) === serviceTypeFilter
                                )?.name
                              : "Service Type"}
                          </Typography>
                        </Box>
                      )}
                      onOpen={fetchServiceOptions} 
                      disabled={loadingServiceOptions}
                    >
                      <MenuItem value="">
                        <em>All Services</em>
                      </MenuItem>
                      {loadingServiceOptions ? (
                        <MenuItem disabled>
                          <CircularProgress size={20} /> Loading...
                        </MenuItem>
                      ) : (
                    
                        serviceOptions.map((option) => (
                          <MenuItem key={option.id} value={String(option.id)}>
                            {option.name}
                          </MenuItem>
                        ))
                      )}
                    </Select>
                  </FormControl>

              
                  <FormControl size="small" className="filter-dropdown">
                    <Select
                      value={offerUsedFilter}
                      onChange={(e) => setOfferUsedFilter(e.target.value)}
                      displayEmpty
                      renderValue={() => (
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <LocalOfferIcon fontSize="small" />
                          <Typography variant="body2" color="textSecondary">
                            Offer Used
                          </Typography>
                        </Box>
                      )}
                    >
                      <MenuItem value="">
                        <em>All Offers</em>
                      </MenuItem>
              
                      {uniqueOfferCodes.map((code) => (
                        <MenuItem key={code} value={code}>
                          {code}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {loadingOffers ? (
                <Box display="flex" justifyContent="center" p={4}>
                  <CircularProgress />{" "}
            
                </Box>
              ) : (
                <TableContainer component={Paper} className="table-container">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Service</TableCell>
                        <TableCell>Target Audience</TableCell>
                        <TableCell>Offer Type</TableCell>
                        <TableCell>Offer Code</TableCell>
                        <TableCell>Offer Name</TableCell>
                        <TableCell>Created On</TableCell>
                        <TableCell>Initiated By</TableCell>
                        <TableCell>Approved Date</TableCell>
                        <TableCell>Last Used</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>No of Usage</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
          
                      {sortedOffers.map((offer) => (
                        <TableRow key={offer.id}>
                          <TableCell>{offer.service || "-"}</TableCell>
                          <TableCell>{offer.targetAudience || "-"}</TableCell>
                          <TableCell>{offer.offerType || "-"}</TableCell>
                          <TableCell>{offer.offerCode || "-"}</TableCell>
                          <TableCell>{offer.offerName || "-"}</TableCell>
                          <TableCell>{offer.createdOn || "-"}</TableCell>
                          <TableCell>{offer.initiatedBy || "-"}</TableCell>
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
              disabled={!isOfferGenerated || !isPreSalesService || offerType !== "discount_percent"}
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
