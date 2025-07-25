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

} from "@mui/material";
import {
 
  Sort,
  LocalOffer,
  AccessTime,
  Category,
} from "@mui/icons-material";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import "./OfferUtilizationData.scss";
import searchGif from "../../../../../assets/media/gif/search.gif";

interface OfferUtilizationDataProps {
  branchName: string;
}

interface UtilizationRecord {
  sNo: number;
  memberName: string;
  memberId: string;
  service: string;
  targetAudience: string;
  offerUsed: string;
  dateOfUsage: string;
  value: string;
  finalPayment: string;
}

const OfferUtilizationData: React.FC<OfferUtilizationDataProps> = ({
  branchName,
}) => {
  const [utilizationData, setUtilizationData] = useState<UtilizationRecord[]>([
    {
      sNo: 1,
      memberName: "Nitish",
      memberId: "848392",
      service: "General membership",
      targetAudience: "3 Months",
      offerUsed: "WELCOME10",
      dateOfUsage: "25/06/2025 10:45",
      value: "₹500 (Discount Amount)",
      finalPayment: "₹1,000",
    },
    {
      sNo: 2,
      memberName: "Kalaivani",
      memberId: "848393",
      service: "Personal Training",
      targetAudience: "Renewal",
      offerUsed: "PTFLEX50",
      dateOfUsage: "28/06/2025 10:45",
      value: "₹750",
      finalPayment: "₹1,750",
    },
    {
      sNo: 3,
      memberName: "Mithun",
      memberId: "848394",
      service: "Classes",
      targetAudience: "Renewal",
      offerUsed: "WALBON100",
      dateOfUsage: "22/06/2025 10:45",
      value: "₹100 (Wallet Points)",
      finalPayment: "₹0",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortFilter, setSortFilter] = useState("");
  const [offerUsedFilter, setOfferUsedFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("");
  const [serviceTypes, setServiceTypes] = useState<string[]>([]);

  const getBranchIdFromName = (name: string): number | null => {
    if (name === "Slam - vadavalli") return 1;
    return null;
  };

  const branchId = getBranchIdFromName(branchName);


  useEffect(() => {
    if (!branchId) {
      setServiceTypes([]);
      return;
    }

    apiGet(API.get_service_types_api(branchId))
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data)) {
          const types = res.data.map((item: any) => item.name || "Unnamed");
          setServiceTypes(types);
        } else {
          console.error("Invalid API response for service types");
          alert("Failed to load service types");
          setServiceTypes([]);
        }
      })
      .catch((error) => {
        console.error("Error fetching service types:", error);
        alert("Error fetching service types");
        setServiceTypes([]);
      });
  }, [branchId]);


  useEffect(() => {
    if (serviceTypeFilter && branchId) {
      const params = new URLSearchParams({
        branchId: branchId.toString(),
        serviceType: serviceTypeFilter,
      });

      apiGet(`${API.GET_CATEGORY_WISE_RATINGS_API}?${params}`)
        .then((res) => {
          console.log(" Utilization Data API Response (via Category API):", res);
       
        })
        .catch((error) => {
          console.error(" Error fetching utilization data:", error);
        });
    }
  }, [serviceTypeFilter, branchId]);

  const filteredData = utilizationData.filter((record) => {
    const matchesSearch =
      record.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.memberId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.offerUsed.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesOfferUsed =
      !offerUsedFilter || record.offerUsed === offerUsedFilter;
    const matchesDate = !dateFilter || record.dateOfUsage.includes(dateFilter);
    const matchesService =
      !serviceTypeFilter || record.service === serviceTypeFilter;

    return matchesSearch && matchesOfferUsed && matchesDate && matchesService;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (sortFilter === "memberNameAsc") {
      return a.memberName.localeCompare(b.memberName);
    }
    if (sortFilter === "memberNameDesc") {
      return b.memberName.localeCompare(a.memberName);
    }
    return 0;
  });

  return (
  <Box className="offer-utilization-data">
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
                value={sortFilter}
                onChange={(e) => setSortFilter(e.target.value)}
                displayEmpty
                renderValue={() => (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Sort fontSize="small" />
                    <Typography variant="body2" color="textSecondary">
                      Sort
                    </Typography>
                  </Box>
                )}
              >
                <MenuItem value="memberNameAsc">Member Name (A-Z)</MenuItem>
                <MenuItem value="memberNameDesc">Member Name (Z-A)</MenuItem>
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
                <MenuItem value="25/06/2025">25/06/2025</MenuItem>
                <MenuItem value="28/06/2025">28/06/2025</MenuItem>
                <MenuItem value="22/06/2025">22/06/2025</MenuItem>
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
                value={offerUsedFilter}
                onChange={(e) => setOfferUsedFilter(e.target.value)}
                displayEmpty
                renderValue={() => (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <LocalOffer fontSize="small" />
                    <Typography variant="body2" color="textSecondary">
                      Offer Used
                    </Typography>
                  </Box>
                )}
              >
                <MenuItem value="">All Offers</MenuItem>
                <MenuItem value="WELCOME10">WELCOME10</MenuItem>
                <MenuItem value="PTFLEX50">PTFLEX50</MenuItem>
                <MenuItem value="WALBON100">WALBON100</MenuItem>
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
              {sortedData.map((record) => (
                <TableRow key={record.sNo} hover>
                  <TableCell>{record.sNo}</TableCell>
                  <TableCell>{record.memberName}</TableCell>
                  <TableCell>{record.memberId}</TableCell>
                  <TableCell>{record.service}</TableCell>
                  <TableCell>{record.targetAudience}</TableCell>
                  <TableCell>{record.offerUsed}</TableCell>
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
