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
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import SortIcon from '@mui/icons-material/Sort';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CategoryIcon from '@mui/icons-material/Category';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import './OfferBuilderPage.scss';

const OfferBuilderPage: React.FC = () => {
  // === Top section states ===
  const [service, setService] = useState('');
  const [audience, setAudience] = useState('');
  const [offerType, setOfferType] = useState('');
  const [offerPurpose, setOfferPurpose] = useState('');

  // === Filters and data states for Offer List ===
  const [searchTerm, setSearchTerm] = useState('');
  const [sortFilter, setSortFilter] = useState('');
  const [offerUsedFilter, setOfferUsedFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('');
 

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


  return (
    <Box className="page-wrapper">
      <Card className="offer-builder-main-card">
        <CardContent>
          {/* === Offer Builder Header === */}
          <Typography variant="h5" className="offer-builder-title">
            Offer Builder
          </Typography>

          {/* === Offer Builder Inputs === */}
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
                <Button
                  variant="contained"
                  className="generate-offer-button"
                  startIcon={<AddIcon />}
                >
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
          >
            Value & Rules
          </Button>

          <Box className="offer-utilization-data">
            <Box className="content-card">
              {/* Filters Row */}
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

                {/* Dropdown Filters */}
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
                            Select Date
                          </Typography>
                        </Box>
                      )}
                    >
                      <MenuItem value="">All Dates</MenuItem>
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
                      <MenuItem value="">All Services</MenuItem>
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
                      <MenuItem value="">All Offers</MenuItem>
                      <MenuItem value="WELCOME10">WELCOME10</MenuItem>
                      <MenuItem value="PTFLEX50">PTFLEX50</MenuItem>
                      <MenuItem value="WALBONUS">WALBONUS</MenuItem>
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
                            Offer Code
                          </Typography>
                        </Box>
                      )}
                    >
                      <MenuItem value="">All Offer Codes</MenuItem>
             
                      {Array.from(new Set(offersList.map(offer => offer.offerCode))).map(code => (
                        <MenuItem key={code} value={code}>{code}</MenuItem>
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
                    {sortedData.map((offer, index) => (
                      <TableRow key={offer.id} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{offer.service}</TableCell>
                        <TableCell>{offer.type}</TableCell>
                        <TableCell>{offer.offerType}</TableCell>
                        <TableCell>{offer.offerCode}</TableCell>
                        <TableCell>{offer.offerName}</TableCell>
                        <TableCell>{offer.createdOn}</TableCell>
                        <TableCell>{offer.initiatedBy}</TableCell>
                        <TableCell>{offer.offerLifeSpan}</TableCell>
                        <TableCell>
                          <Chip
                            label={offer.status}
                            color={getStatusColor(offer.status) as any}
                            size="small"
                          />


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
    </Box>
  );
};

export default OfferBuilderPage;