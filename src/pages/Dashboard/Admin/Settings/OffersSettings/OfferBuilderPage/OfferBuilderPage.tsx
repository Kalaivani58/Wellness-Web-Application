import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
} from '@mui/material';

import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';

import AddIcon from '@mui/icons-material/Add';
import SortIcon from '@mui/icons-material/Sort';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CategoryIcon from '@mui/icons-material/Category';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from "dayjs";


import './OfferBuilderPage.scss';

import FlatDiscountSection from './FlatDiscountSection/FlatDiscountSection';
import WalletPointsSection from './WalletPointsSection/WalletPointsSection';
import VoucherSection from './VoucherSection/VoucherSection';
import GoodiesSection from './GoodiesSection/GoodiesSection';
import ExtensionSection from './ExtensionSection/ExtensionSection';
import PlanPricing from './PlanPricing/PlanPricing';

import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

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

const OfferBuilderPage: React.FC = () => {
 
  const [service, setService] = useState(''); // Selected Service ID for Offer Builder
  const [audience, setAudience] = useState(''); // Selected Target Audience ID for Offer Builder
  const [offerType, setOfferType] = useState(''); // Selected Offer Type ID for Offer Builder
  const [offerPurpose, setOfferPurpose] = useState(''); // Offer Purpose text field

  const [searchTerm, setSearchTerm] = useState(''); // Search input for offers
  const [sortFilter, setSortFilter] = useState(''); // Sort filter for offers
  const [offerUsedFilter, setOfferUsedFilter] = useState(''); // Filter by Offer Code
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null); // Filter by Date
  const [serviceTypeFilter, setServiceTypeFilter] = useState(''); // Filter by Service Type ID for Offer Utilization

  const [openValueRulesDialog, setOpenValueRulesDialog] = useState(false);
  const [selectedValueRulesTab, setSelectedValueRulesTab] = useState('planPricing');

  const [serviceOptions, setServiceOptions] = useState<DropdownOption[]>([]);
  const [loadingServiceOptions, setLoadingServiceOptions] = useState(false);
  const [serviceOptionsFetched, setServiceOptionsFetched] = useState(false); 

  const [offerTypeOptions, setOfferTypeOptions] = useState<DropdownOption[]>([]);
  const [loadingOfferTypeOptions, setLoadingOfferTypeOptions] = useState(false);
  const [offerTypeOptionsFetched, setOfferTypeOptionsFetched] = useState(false); 
  const [targetAudienceOptions, setTargetAudienceOptions] = useState<DropdownOption[]>([]);
  const [loadingTargetAudienceOptions, setLoadingTargetAudienceOptions] = useState(false);
  const [targetAudienceOptionsFetched, setTargetAudienceOptionsFetched] = useState(false); 

  const [offers, setOffers] = useState<Offer[]>([]);
  const [loadingOffers, setLoadingOffers] = useState(false);

  const branchId = 1;

  const fetchServiceOptions = useCallback(async () => {
    if (serviceOptionsFetched) {
      return; 
    }
    setLoadingServiceOptions(true);
    try {
  
      const res = await apiGet(API.get_service_types_api(branchId));
      if (res?.status?.code === 1000 && Array.isArray(res.data)) {
        setServiceOptions(res.data.map((item: any) => ({ id: item.id, name: item.name })));
        setServiceOptionsFetched(true); 
      } else {
        setServiceOptions([]);
        console.warn("API returned no data or an error for service types:", res);
      }
    } catch (error) {
      console.error("Failed to fetch service types:", error);
      setServiceOptions([]);
    } finally {
      setLoadingServiceOptions(false);
    }
  }, [branchId, serviceOptionsFetched]);



  const fetchOfferTypeOptions = useCallback(async () => {
    if (offerTypeOptionsFetched) {
      return; 
    }
    setLoadingOfferTypeOptions(true);
    try {
 
      const hardcodedOptions: DropdownOption[] = [
        { id: 'discount_percent', name: '% Discount' },
        { id: 'discount_flat', name: 'Flat % Discount' },
        { id: 'voucher', name: 'Voucher' },
        { id: 'wallet_points', name: 'Wallet Points' },
        { id: 'goodie', name: 'Goodie' },
        { id: 'extension', name: 'Extensions' },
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
      return; // Data already fetched, no need to call API again
    }
    setLoadingTargetAudienceOptions(true);
    try {
   
      const hardcodedOptions: DropdownOption[] = [
        { id: 'all_users', name: 'All Users' },
        { id: 'new_users', name: 'New Users' },
        { id: 'existing_users', name: 'Existing Users' },
        { id: 'membership_renewal', name: 'Membership Renewal' },
      ];
      setTargetAudienceOptions(hardcodedOptions);
      // --- END IMPORTANT ---

      setTargetAudienceOptionsFetched(true); // Mark as fetched successfully
    } catch (error) {
      console.error("Failed to fetch target audiences:", error);
      setTargetAudienceOptions([]);
    } finally {
      setLoadingTargetAudienceOptions(false);
    }
  }, [targetAudienceOptionsFetched]); 

  useEffect(() => {
    // Ensure branchId is available before making the API call
    if (!branchId) {
      return;
    }

    // Construct query parameters based on current filter states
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

    setLoadingOffers(true); // Set loading state before fetching
    apiGet(`${API.GET_OFFER_LIST_API}?${queryParams.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          setOffers(res.data); // Update offers state with fetched data
        } else {
          setOffers([]); // Clear offers on API error or empty data
          console.warn("API returned no data or an error for offers:", res);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch offers:", error);
        setOffers([]); // Clear offers on network error
      })
      .finally(() => {
        setLoadingOffers(false); // Always set loading to false after attempt
      });
  }, [branchId, searchTerm, serviceTypeFilter, dateFilter, offerUsedFilter]); // Dependencies for re-fetching offers

  // Derive unique offer codes from the fetched offers for the "Offer Used" filter dropdown
  const uniqueOfferCodes = useMemo(() => {
    return Array.from(new Set(offers.map(offer => offer.offerCode)));
  }, [offers]); // Re-calculate only when 'offers' changes

  const sortedOffers = useMemo(() => {
    let currentOffers = [...offers]; // Create a shallow copy to avoid direct state mutation
    if (sortFilter === 'offerNameAsc') {
      currentOffers.sort((a, b) => a.offerName.localeCompare(b.offerName));
    } else if (sortFilter === 'offerNameDesc') {
      currentOffers.sort((a, b) => b.offerName.localeCompare(a.offerName));
    }
    return currentOffers;
  }, [offers, sortFilter]);


  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Handlers for the "Value & Rules" dialog
  const handleOpenValueRulesDialog = () => {
    setOpenValueRulesDialog(true);
  };

  const handleCloseValueRulesDialog = () => {
    setOpenValueRulesDialog(false);
  };

  const handleValueRulesTabChange = (tab: string) => {
    setSelectedValueRulesTab(tab);
  };

  return (
    <Box className="page-wrapper">
      <Card className="offer-builder-main-card">
        <CardContent>
          {/* Offer Builder Section Title */}
          <Typography variant="h5" className="offer-builder-title">
            Offer Builder
          </Typography>

          {/* Top Section: Offer Creation Inputs */}
          <Box className="input-section-flex">
            <Box className="input-row-flex">
              {/* Select Service Dropdown (Top Section) */}
              <FormControl variant="outlined" className="offer-dropdown input-flex-item">
                <InputLabel>Select Service</InputLabel>
                <Select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  label="Select Service"
                  IconComponent={KeyboardArrowDownIcon}
                  onOpen={fetchServiceOptions} // Fetch service types when dropdown is opened
                  disabled={loadingServiceOptions} // Disable while loading
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {loadingServiceOptions ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} /> Loading...
                    </MenuItem>
                  ) : (
                    // Render fetched service types
                    serviceOptions.map((option) => (
                      <MenuItem key={option.id} value={String(option.id)}>
                        {option.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>

              {/* Offer Type Dropdown (Top Section) */}
              <FormControl variant="outlined" className="offer-dropdown input-flex-item">
                <InputLabel>Offer Type</InputLabel>
                <Select
                  value={offerType}
                  onChange={(e) => setOfferType(e.target.value)}
                  label="Offer Type"
                  IconComponent={KeyboardArrowDownIcon}
                  onOpen={fetchOfferTypeOptions} // <--- API call on dropdown open
                  disabled={loadingOfferTypeOptions} // Disable while loading
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {loadingOfferTypeOptions ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} /> Loading...
                    </MenuItem>
                  ) : (
                    // Render fetched offer types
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
              {/* Target Audience Dropdown (Top Section) */}
              <FormControl variant="outlined" className="offer-dropdown input-flex-item">
                <InputLabel>Target Audience</InputLabel>
                <Select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  label="Target Audience"
                  IconComponent={KeyboardArrowDownIcon}
                  onOpen={fetchTargetAudienceOptions} // <--- API call on dropdown open
                  disabled={loadingTargetAudienceOptions} // Disable while loading
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {loadingTargetAudienceOptions ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} /> Loading...
                    </MenuItem>
                  ) : (
                    // Render fetched target audiences
                    targetAudienceOptions.map((option) => (
                      <MenuItem key={option.id} value={String(option.id)}>
                        {option.name}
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
                <Button variant="contained" className="generate-offer-button" startIcon={<AddIcon />}>
                  Generate Offer
                </Button>
              </Box>
            </Box>
          </Box>

          {/* Offer Table Section (Static Example Row) */}
          <Box className="offer-table-container">
            <TableContainer component={Paper} className="custom-table-container">
              <Table aria-label="offer table">
                <TableHead className="custom-table-header">
                  <TableRow>
                    <TableCell className="drag-handle-cell">
                    </TableCell>
                    <TableCell>Offer Code</TableCell>
                    <TableCell>Offer Name</TableCell>
                    <TableCell>Edit / Recreate</TableCell>
                    <TableCell>Offer Type</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody className="custom-table-body">
                  {/* This is a static example row. In a real app, you might add dynamically generated offers here. */}
                  <TableRow>
                    <TableCell>
                      <Box component="span" className="drag-handle-icon">⋮⋮⋮</Box>
                    </TableCell>
                    <TableCell className="offer-code-cell">WELCOME10</TableCell>
                    <TableCell>10 % off first renewal</TableCell>
                    <TableCell>
                      <IconButton size="small" className="action-icon-button">
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" className="action-icon-button">
                        <AutorenewOutlinedIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <Box className="discount-chip">Discount</Box>
                    </TableCell>
                  </TableRow>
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

          {/* Offer Utilization Data Section */}
          <Box className="offer-utilization-data">
            <Box className="content-card">
              {/* Filters Row for Offer Utilization Data */}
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
                  {/* Sort Filter Dropdown */}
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
                      <MenuItem value="offerNameDesc">Offer Name (Z-A)</MenuItem>
                    </Select>
                  </FormControl>

                  {/* Date Picker Filter */}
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

                  {/* Service Type Filter Dropdown (Bottom Section) */}
                  <FormControl size="small" className="filter-dropdown">
                    <Select
                      value={serviceTypeFilter}
                      onChange={(e) => setServiceTypeFilter(e.target.value)}
                      displayEmpty
                      renderValue={() => (
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <CategoryIcon fontSize="small" />
                          <Typography variant="body2" color="textSecondary">
                            {/* Display selected service name or "Service Type" */}
                            {serviceTypeFilter
                              ? serviceOptions.find((s) => String(s.id) === serviceTypeFilter)?.name
                              : "Service Type"}
                          </Typography>
                        </Box>
                      )}
                      onOpen={fetchServiceOptions} // Fetch service types when dropdown is opened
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
                        // Render fetched service types
                        serviceOptions.map((option) => (
                          <MenuItem key={option.id} value={String(option.id)}>
                            {option.name}
                          </MenuItem>
                        ))
                      )}
                    </Select>
                  </FormControl>

                  {/* Offer Used Filter Dropdown (Dynamically populated from fetched offers) */}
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
                      {/* Dynamically populate with unique offer codes from fetched data */}
                      {uniqueOfferCodes.map((code) => (
                        <MenuItem key={code} value={code}>
                          {code}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {/* Offer Utilization Data Table */}
              {loadingOffers ? (
                <Box display="flex" justifyContent="center" p={4}>
                  <CircularProgress /> {/* Show loading spinner while fetching offers */}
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
                      {/* Map over the sorted and filtered offers to render table rows */}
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

      {/* Value & Rules Dialog */}
      <Dialog
        open={openValueRulesDialog}
        onClose={handleCloseValueRulesDialog}
        maxWidth="md"
        fullWidth
        className="value-rules-dialog"
      >
        <DialogTitle className="value-rules-dialog-title">
          <Typography variant="h6">Value & Rules</Typography>
          <IconButton aria-label="close" onClick={handleCloseValueRulesDialog} className="close-button">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent className="value-rules-dialog-content">
          {/* Left Panel: Navigation Buttons for Value & Rules Tabs */}
          <Box className="left-panel">
            <Button
              className={`nav-button ${selectedValueRulesTab === 'planPricing' ? 'active' : ''}`}
              onClick={() => handleValueRulesTabChange('planPricing')}
            >
              Plan Pricing & AI Discount Configuration
            </Button>
            <Button
              className={`nav-button ${selectedValueRulesTab === 'flatDiscount' ? 'active' : ''}`}
              onClick={() => handleValueRulesTabChange('flatDiscount')}
            >
              Flat % Discount
            </Button>
            <Button
              className={`nav-button ${selectedValueRulesTab === 'walletPoints' ? 'active' : ''}`}
              onClick={() => handleValueRulesTabChange('walletPoints')}
            >
              Wallet Points
            </Button>
            <Button
              className={`nav-button ${selectedValueRulesTab === 'vouchers' ? 'active' : ''}`}
              onClick={() => handleValueRulesTabChange('vouchers')}
            >
              Vouchers
            </Button>
            <Button
              className={`nav-button ${selectedValueRulesTab === 'goodiesMerchandise' ? 'active' : ''}`}
              onClick={() => handleValueRulesTabChange('goodiesMerchandise')}
            >
              Goodies / Merchandise
            </Button>
            <Button
              className={`nav-button ${selectedValueRulesTab === 'extension' ? 'active' : ''}`}
              onClick={() => handleValueRulesTabChange('extension')}
            >
              Extension
            </Button>
          </Box>

          <Box className="panel-divider" />

          {/* Right Panel: Content based on selected Value & Rules Tab */}
          <Box className="right-panel">
            {selectedValueRulesTab === 'planPricing' && (
              <PlanPricing />
            )}
            {selectedValueRulesTab === 'flatDiscount' && (
              <FlatDiscountSection />
            )}
            {selectedValueRulesTab === 'walletPoints' && (
              <WalletPointsSection />
            )}
            {selectedValueRulesTab === 'vouchers' && (
              <VoucherSection />
            )}
            {selectedValueRulesTab === 'goodiesMerchandise' && (
              <GoodiesSection />
            )}
            {selectedValueRulesTab === 'extension' && (
              <ExtensionSection />
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default OfferBuilderPage;
