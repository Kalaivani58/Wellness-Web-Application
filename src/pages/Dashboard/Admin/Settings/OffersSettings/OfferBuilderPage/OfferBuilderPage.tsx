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
  DialogActions,
  Slider, 
  Checkbox,
  FormControlLabel, 
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add'; 
import SortIcon from '@mui/icons-material/Sort';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CategoryIcon from '@mui/icons-material/Category';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CloseIcon from '@mui/icons-material/Close'; 
import SendIcon from '@mui/icons-material/Send';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'; 
import './OfferBuilderPage.scss';
import FlatDiscountSection from './FlatDiscountSection/FlatDiscountSection';
import WalletPointsSection from './WalletPointsSection/WalletPointsSection';
import VoucherSection from './VoucherSection/VoucherSection';
import GoodiesSection from './GoodiesSection/GoodiesSection';
import ExtensionSection from './ExtensionSection/ExtensionSection';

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
  const [planName, setPlanName] = useState('Gold Annual');
  const [duration, setDuration] = useState('12 months');
  const [actualPrice, setActualPrice] = useState('₹24,000');
  const [stdPercent, setStdPercent] = useState<number>(20); 
  const [initialOffer, setInitialOffer] = useState('₹21,600'); 
  const [disableAI, setDisableAI] = useState(false);
  const [finalRange, setFinalRange] = useState<number[]>([10, 25]); 
  const [finalRangeMinPrice, setFinalRangeMinPrice] = useState('₹20,520'); 
  const [finalRangeMaxPrice, setFinalRangeMaxPrice] = useState('₹18,360'); 


  const builderOffers = [
    {
      code: 'WELCOME10',
      name: '10% off first renewal',
      tag: 'Discount',
    },
  ];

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


  const stdPercentMarks = [
    { value: 0, label: '0%' },
    { value: 10, label: '10%' },
    { value: 20, label: '20%' },
    { value: 30, label: '30%' },
    { value: 40, label: '40%' },
    { value: 50, label: '50%' },
    { value: 60, label: '60%' },
    { value: 70, label: '70%' },
    { value: 80, label: '80%' },
    { value: 90, label: '90%' },
    { value: 100, label: '100%' },
  ];


  const finalRangeMarks = [
    { value: 0, label: '0%' },
    { value: 5, label: '5%' },
    { value: 10, label: '10%' },
    { value: 15, label: '15%' },
    { value: 20, label: '20%' },
    { value: 25, label: '25%' },
    { value: 30, label: '30%' },
    { value: 35, label: '35%' },
    { value: 40, label: '40%' },
    { value: 45, label: '45%' },
    { value: 50, label: '50%' },
  ];


  const handleStdPercentChange = (_event: Event, newValue: number | number[]) => {
    setStdPercent(newValue as number);
 
    const price = parseFloat(actualPrice.replace(/[₹,]/g, ''));
    if (!isNaN(price)) {
      setInitialOffer(`₹${(price * (1 - (newValue as number) / 100)).toLocaleString('en-IN')}`);
    }
  };


  const handleFinalRangeChange = (_event: Event, newValue: number | number[]) => {
    setFinalRange(newValue as number[]);
    const price = parseFloat(actualPrice.replace(/[₹,]/g, ''));
    if (!isNaN(price)) {
      const minDiscount = (newValue as number[])[0];
      const maxDiscount = (newValue as number[])[1];
      setFinalRangeMinPrice(`₹${(price * (1 - minDiscount / 100)).toLocaleString('en-IN')}`);
      setFinalRangeMaxPrice(`₹${(price * (1 - maxDiscount / 100)).toLocaleString('en-IN')}`);
    }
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
                  <MenuItem value="service1">Service 1</MenuItem>
                  <MenuItem value="service2">Service 2</MenuItem>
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
                  <MenuItem value="discount">Discount</MenuItem>
                  <MenuItem value="gift">Gift</MenuItem>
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

          {/* === Offer Builder Table === */}
          <TableContainer component={Paper} className="offer-table-container">
            <Table>
              <TableHead className="table-header">
                <TableRow>
                  <TableCell>Offer Code</TableCell>
                  <TableCell>Offer Name</TableCell>
                  <TableCell>Edit / Recreate</TableCell>
                  <TableCell>Tag Type</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {builderOffers.map((offer) => (
                  <TableRow key={offer.code}>
                    <TableCell>{offer.code}</TableCell>
                    <TableCell>{offer.name}</TableCell>
                    <TableCell>
                      <IconButton aria-label="edit">
                        <EditIcon />
                      </IconButton>
                      <IconButton aria-label="recreate">
                        <RefreshIcon />
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <Chip label={offer.tag} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Button
            variant="contained"
            className="value-rules-button"
            startIcon={<AddIcon />}
            onClick={handleOpenValueRulesDialog} 
          >
            Value & Rules
          </Button>

            <Button
            variant="contained"
            className="send-rules-button"
            startIcon={<SendIcon/>}
       
          >
            Send For Approval
            
          </Button>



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
              <Box className="right-panel-card">
                <Typography variant="h6" className="section-title">
                  Plan Basics
                </Typography>
                <Box className="plan-basics-grid">
                  <Box className="plan-basic-item">
                    <Typography className="plan-basic-label">Plan Name</Typography>
                    <TextField
                      label=""
                      variant="outlined"
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                      fullWidth
                      className="plan-basic-value-field"
                    />
                  </Box>
                  <Box className="plan-basic-item">
                    <Typography className="plan-basic-label">Duration</Typography>
                    <FormControl variant="outlined"  className="plan-basic-value-field">
                      <InputLabel htmlFor="duration-select"></InputLabel> 
                      <Select
                        value={duration}
                        onChange={(e) => setDuration(e.target.value as string)}
                        label="" 
                        IconComponent={KeyboardArrowDownIcon}
                        inputProps={{ id: 'duration-select' }} 
                      >
                        <MenuItem value="1 month">1 Month</MenuItem>
                        <MenuItem value="3 months">3 Months</MenuItem>
                        <MenuItem value="6 months">6 Months</MenuItem>
                        <MenuItem value="12 months">12 Months</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  <Box className="plan-basic-item">
                    <Typography className="plan-basic-label">Actual Price</Typography>
                    <TextField
                      label=""
                      variant="outlined"
                      value={actualPrice}
                      onChange={(e) => setActualPrice(e.target.value)}
                      fullWidth
                      className="plan-basic-value-field"
                    />
                  </Box>
                </Box>

                <Typography variant="h6" className="section-title">
                  Discount Framework
                </Typography>

                <Box className="discount-section">
                  <Box className="discount-item">
                    <Typography className="discount-label">Std %</Typography>
                    <Box className="slider-and-value-container">
                      <Slider
                        value={stdPercent}
                        onChange={handleStdPercentChange}
                        valueLabelDisplay="on"
                        marks={stdPercentMarks}
                        min={0}
                        max={100}
                        className="discount-slider"
                      />
                    </Box>
                  </Box>
                  <Box className="initial-offer-row">
                    <Typography variant="body1" className="initial-offer-label">Initial Offer</Typography>
                    <TextField
                      variant="outlined"
                      value={initialOffer}
                  
                      className="initial-offer-field"
                      size="small"
                    />
                  </Box>
                </Box>

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={disableAI}
                      onChange={(e) => setDisableAI(e.target.checked)}
                      name="disableAI"
                      color="primary"
                    />
                  }
                  label="Disable AI"
                  className="disable-ai-checkbox"
                />

                <Box className="discount-section">
                  <Box className="discount-item">
                    <Typography variant="body1" className="discount-label">
                      Final Range
                    </Typography>
                    <Box className="slider-and-value-container">
                      <Slider
                        value={finalRange}
                        onChange={handleFinalRangeChange}
                        valueLabelDisplay="on"
                        marks={finalRangeMarks}
                        min={0}
                        max={50}
                        className="discount-slider"
                      />
                    </Box>
                  </Box>
                  <Box className="final-range-values">
                    <TextField
                      variant="outlined"
                      value={finalRangeMinPrice}

                      className="final-range-field"
                      size="small"
                    />
                    <TextField
                      variant="outlined"
                      value={finalRangeMaxPrice}

                      className="final-range-field"
                      size="small"
                    />
                    <DialogActions className="value-rules-dialog-actions">
                      <Button variant="contained" className="next-button" endIcon={<ArrowForwardIcon />}>
                        Next
                      </Button>
                    </DialogActions>
                  </Box>
                </Box>
              </Box>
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
