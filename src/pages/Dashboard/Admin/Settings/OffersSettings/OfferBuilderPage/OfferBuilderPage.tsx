import React, { useState } from 'react';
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

import './OfferBuilderPage.scss';
import FlatDiscountSection from './FlatDiscountSection/FlatDiscountSection';
import WalletPointsSection from './WalletPointsSection/WalletPointsSection';
import VoucherSection from './VoucherSection/VoucherSection';
import GoodiesSection from './GoodiesSection/GoodiesSection';
import ExtensionSection from './ExtensionSection/ExtensionSection';
import PlanPricing from './PlanPricing/PlanPricing';

const OfferBuilderPage: React.FC = () => {

  const [service, setService] = useState('');
  const [audience, setAudience] = useState('');
  const [offerType, setOfferType] = useState('');
  const [offerPurpose, setOfferPurpose] = useState('');


  const [searchTerm, setSearchTerm] = useState('');
  const [sortFilter, setSortFilter] = useState('');
  const [offerUsedFilter, setOfferUsedFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('');


  const [openValueRulesDialog, setOpenValueRulesDialog] = useState(false);

  const [selectedValueRulesTab, setSelectedValueRulesTab] = useState('planPricing');




  const offersList = [
    {
      id: 1,
      service: 'Pre-Sale',
      type: '3 Months',
      offerType: 'Discount',
      offerCode: 'WELCOME10',
      offerName: 'Welcome Discount',
      createdOn: '15/06/2025 10:30',
      initiatedBy: 'MD',
      offerLifeSpan: '15/06/2025 - 15/07/2025',
      status: 'Approved',
    },
    {
      id: 2,
      service: 'PT Session',
      type: 'New Member',
      offerType: 'Discount',
      offerCode: 'PTFLEX50',
      offerName: '50% Off on First PT Pack',
      createdOn: '10/06/2025 09:30',
      initiatedBy: 'MD',
      offerLifeSpan: '15/06/2025 - 15/07/2025',
      status: 'Pending',
    },
    {
      id: 3,
      service: 'Classes',
      type: 'Renewal',
      offerType: 'Wallet Points',
      offerCode: 'WALBONUS',
      offerName: 'Wallet Bonus ₹100 on Referral',
      createdOn: '15/06/2025 10:30',
      initiatedBy: 'Admin',
      offerLifeSpan: '15/06/2025 - 15/07/2025',
      status: 'Rejected',
    },
  ];

  const filteredData = offersList.filter((offer) => {
    const matchesSearch =
      offer.offerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.offerCode.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesOfferUsed =
      !offerUsedFilter || offer.offerCode === offerUsedFilter;
    const matchesDate =
      !dateFilter || offer.createdOn.includes(dateFilter);
    const matchesService =
      !serviceTypeFilter || offer.service === serviceTypeFilter;

    return matchesSearch && matchesOfferUsed && matchesDate && matchesService;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (sortFilter === 'offerNameAsc') {
      return a.offerName.localeCompare(b.offerName);
    }
    if (sortFilter === 'offerNameDesc') {
      return b.offerName.localeCompare(a.offerName);
    }
    return 0;
  });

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

          <Typography variant="h5" className="offer-builder-title">
            Offer Builder
          </Typography>

          <Box className="input-section-flex">
            <Box className="input-row-flex">
              <FormControl variant="outlined" className="offer-dropdown input-flex-item">
                <InputLabel>Select Service</InputLabel>
                <Select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  label="Select Service"
                  IconComponent={KeyboardArrowDownIcon}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  <MenuItem value="service1">Pre-Sales</MenuItem>
                  <MenuItem value="service2">Membership Renewal</MenuItem>
                  <MenuItem value="service1">PT Session</MenuItem>
                  <MenuItem value="service2">Classes</MenuItem>
                  <MenuItem value="service1">Campaign</MenuItem>
                  <MenuItem value="service2">Referral</MenuItem>
                  <MenuItem value="service1">Feedback</MenuItem>
                  <MenuItem value="service2">Survey</MenuItem>

                </Select>
              </FormControl>

              <FormControl variant="outlined" className="offer-dropdown input-flex-item">
                <InputLabel>Offer Type</InputLabel>
                <Select
                  value={offerType}
                  onChange={(e) => setOfferType(e.target.value)}
                  label="Offer Type"
                  IconComponent={KeyboardArrowDownIcon}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  <MenuItem value="discount">Extensions</MenuItem>
                  <MenuItem value="gift">Discount</MenuItem>
                  <MenuItem value="discount">Voucher</MenuItem>
                  <MenuItem value="gift">Wallet </MenuItem>
                  <MenuItem value="discount">Goodie </MenuItem>

                </Select>
              </FormControl>
            </Box>

            <Box className="input-row-flex">
              <FormControl variant="outlined" className="offer-dropdown input-flex-item">
                <InputLabel>Target Audience</InputLabel>
                <Select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  label="Target Audience"
                  IconComponent={KeyboardArrowDownIcon}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  <MenuItem value="all">All Users</MenuItem>
                  <MenuItem value="new">New Users</MenuItem>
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
                <Button variant="contained" className="generate-offer-button" startIcon={<AddIcon />}>
                  Generate Offer
                </Button>
              </Box>
            </Box>
          </Box>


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
                      <MenuItem value="offerNameDesc">Offer Name (Z-A)</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small" className="filter-dropdown">
                    <Select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      displayEmpty
                      renderValue={() => (
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <AccessTimeIcon fontSize="small" />
                          <Typography variant="body2" color="textSecondary">
                            Date
                          </Typography>
                        </Box>
                      )}
                    >
                      <MenuItem value="">
                        <em>All Dates</em>
                      </MenuItem>
                      <MenuItem value="15/06/2025">15/06/2025</MenuItem>
                      <MenuItem value="10/06/2025">10/06/2025</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small" className="filter-dropdown">
                    <Select
                      value={serviceTypeFilter}
                      onChange={(e) => setServiceTypeFilter(e.target.value)}
                      displayEmpty
                      renderValue={() => (
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <CategoryIcon fontSize="small" />
                          <Typography variant="body2" color="textSecondary">
                            Service Type
                          </Typography>
                        </Box>
                      )}
                    >
                      <MenuItem value="">
                        <em>All Services</em>
                      </MenuItem>
                      <MenuItem value="Pre-Sale">Pre-Sale</MenuItem>
                      <MenuItem value="PT Session">PT Session</MenuItem>
                      <MenuItem value="Classes">Classes</MenuItem>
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
                      <MenuItem value="WELCOME10">WELCOME10</MenuItem>
                      <MenuItem value="PTFLEX50">PTFLEX50</MenuItem>
                      <MenuItem value="WALBONUS">WALBONUS</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>


              <TableContainer component={Paper} className="table-container">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Service</TableCell>
                      <TableCell>Type</TableCell>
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
                    {sortedData.map((offer) => (
                      <TableRow key={offer.id}>
                        <TableCell>{offer.service}</TableCell>
                        <TableCell>{offer.type}</TableCell>
                        <TableCell>{offer.offerType}</TableCell>
                        <TableCell>{offer.offerCode}</TableCell>
                        <TableCell>{offer.offerName}</TableCell>
                        <TableCell>{offer.createdOn}</TableCell>
                        <TableCell>{offer.initiatedBy}</TableCell>
                        <TableCell>{offer.offerLifeSpan}</TableCell>
                        <TableCell>
                          <Chip label={offer.status} color={getStatusColor(offer.status)} />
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
          <IconButton aria-label="close" onClick={handleCloseValueRulesDialog} className="close-button">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent className="value-rules-dialog-content">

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
