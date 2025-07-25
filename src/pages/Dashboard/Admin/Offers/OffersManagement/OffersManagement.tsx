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
  Chip,
  
} from "@mui/material";
import {

  LocalOffer,
  Person,
  AccessTime,
  Category,
} from "@mui/icons-material";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import searchGif from "../../../../../assets/media/gif/search.gif";
import "./OffersManagement.scss";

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
  status: "Active" | "Expired" | "Pending";
  noOfUsage: number;
}

const OffersManagement: React.FC<{ branchName: string }> = ({ branchName }) => {
  const [offers, setOffers] = useState<Offer[]>([
    {
      id: 1,
      service: "General membership",
      targetAudience: "3 Months",
      offerType: "% Discount",
      offerCode: "WELCOME10",
      offerName: "Welcome 10% Discount",
      initiatedBy: "Admin",
      createdOn: "15/07/2025 10:30",
      approvedDate: "16/07/2025 09:30",
      lastUsed: "25/07/2025 10:30",
      status: "Active",
      noOfUsage: 120,
    },
    {
      id: 2,
      service: "Personal Training",
      targetAudience: "Renewal",
      offerType: "Wallet Points",
      offerCode: "PTBONUS50",
      offerName: "50 Bonus Wallet Points",
      initiatedBy: "Admin",
      createdOn: "10/07/2025 14:20",
      approvedDate: "11/07/2025 15:30",
      lastUsed: "20/07/2025 10:30",
      status: "Expired",
      noOfUsage: 75,
    },
  ]);

  const [serviceTypes, setServiceTypes] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [offerTypeFilter, setOfferTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");


  useEffect(() => {
    const getBranchIdFromName = (name: string): number => {
      if (name === "Slam - vadavalli") return 1;
      return 1;
    };

    const branchId = getBranchIdFromName(branchName);

    apiGet(API.get_service_types_api(branchId))
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          const types = res.data.map((item: any) => item.name || "Unnamed");
          setServiceTypes(types);
        } else {
          console.warn("Unexpected API response format", res);
          alert("Failed to load service types");
          setServiceTypes([]);
        }
      })
      .catch((error) => {
        console.error(" API Error fetching service types:", error);
        alert("Error fetching service types");
        setServiceTypes([]);
      });
  }, [branchName]);

 
  useEffect(() => {
    if (serviceTypeFilter) {
      const branchId = 1;
      const params = new URLSearchParams({
        branchId: branchId.toString(),
        serviceType: serviceTypeFilter,
      });

      apiGet(`${API.GET_CATEGORY_WISE_RATINGS_API}?${params}`)
        .then((res) => {
          console.log("Offers API Response for serviceType:", res);
         
        })
        .catch((error) => {
          console.error(" API Error fetching offers by service type:", error);
        });
    }
  }, [serviceTypeFilter]);

 
  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      offer.offerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.offerCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.service.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesOfferType =
      !offerTypeFilter || offer.offerType === offerTypeFilter;
    const matchesStatus = !statusFilter || offer.status === statusFilter;
    const matchesService =
      !serviceTypeFilter || offer.service === serviceTypeFilter;

    return (
      matchesSearch && matchesOfferType && matchesStatus && matchesService
    );
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "success";
      case "Expired":
        return "error";
      case "Pending":
        return "warning";
      default:
        return "default";
    }
  };

  return (
  <Box className="offers-management">
    <Box className="content-card">
      <Box className="filters-row">
        <Box className="search-input-wrapper">
          <img src={searchGif} alt="search" className="search-icon" />
          <TextField
            placeholder="Search offers..."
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
                value={offerTypeFilter}
                onChange={(e) => setOfferTypeFilter(e.target.value)}
                displayEmpty
                renderValue={() => (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <LocalOffer fontSize="small" />
                    <Typography variant="body2" color="textSecondary">
                      Offer Type
                    </Typography>
                  </Box>
                )}
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="% Discount">% Discount</MenuItem>
                <MenuItem value="Wallet Points">Wallet Points</MenuItem>
                <MenuItem value="Fixed Amount">Fixed Amount</MenuItem>
                <MenuItem value="Free Trial">Free Trial</MenuItem>
                <MenuItem value="Cashback">Cashback</MenuItem>
              </Select>
            </FormControl>

      
            <FormControl size="small" className="filter-dropdown">
              <Select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                displayEmpty
                renderValue={() => (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <AccessTime fontSize="small" />
                    <Typography variant="body2" color="textSecondary">
                      Select Date
                    </Typography>
                  </Box>
                )}
              >
                <MenuItem value="">All Dates</MenuItem>
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="this_week">This Week</MenuItem>
                <MenuItem value="this_month">This Month</MenuItem>
                <MenuItem value="last_month">Last Month</MenuItem>
              </Select>
            </FormControl>

         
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
                {serviceTypes.map((service, idx) => (
                  <MenuItem key={idx} value={service}>
                    {service}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            
            <FormControl size="small" className="filter-dropdown">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                displayEmpty
                renderValue={() => (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Person fontSize="small" />
                    <Typography variant="body2" color="textSecondary">
                      Status
                    </Typography>
                  </Box>
                )}
              >
                <MenuItem value="">All Status</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Expired">Expired</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

      
        <TableContainer className="table-container">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Service</TableCell>
                <TableCell>Target Audience</TableCell>
                <TableCell>Offer Type</TableCell>
                <TableCell>Offer Code</TableCell>
                <TableCell>Offer Name</TableCell>
                <TableCell>Initiated By</TableCell>
                <TableCell>Created On</TableCell>
                <TableCell>Approved Date</TableCell>
                <TableCell>Last Used</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>No of Usage</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOffers.map((offer, index) => (
                <TableRow key={offer.id} hover>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{offer.service}</TableCell>
                  <TableCell>{offer.targetAudience}</TableCell>
                  <TableCell>{offer.offerType}</TableCell>
                  <TableCell>{offer.offerCode}</TableCell>
                  <TableCell>{offer.offerName}</TableCell>
                  <TableCell>{offer.initiatedBy}</TableCell>
                  <TableCell>{offer.createdOn}</TableCell>
                  <TableCell>{offer.approvedDate}</TableCell>
                  <TableCell>{offer.lastUsed}</TableCell>
                  <TableCell>
                    <Chip
                      label={offer.status}
                      color={getStatusColor(offer.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{offer.noOfUsage}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default OffersManagement;
