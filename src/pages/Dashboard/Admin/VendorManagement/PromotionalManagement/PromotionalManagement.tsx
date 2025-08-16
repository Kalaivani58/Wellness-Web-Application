import React, { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Switch,
  Button,
  Box,
  Link,
  InputAdornment,
} from "@mui/material";
import searchGif from "../../../../../assets/media/gif/search.gif";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import "./PromotionalManagement.scss";

interface VendorData {
  id: number;
  vendorName: string;
  contactPerson: string;
  contactInfo: string;
  mailId: string;
  suppliedItems: string[];
  status: boolean;
}

const PromotionalManagement: React.FC = () => {
  const [search, setSearch] = useState("");
  const [vendors, setVendors] = useState<VendorData[]>([
    {
      id: 1,
      vendorName: "FitBrand Co.",
      contactPerson: "Arjun Mehta",
      contactInfo: "+91-9876543210",
      mailId: "fitbrand@xyz.com",
      suppliedItems: ["Shaker Bottle", "Gym T-Shirt"],
      status: true,
    },
    {
      id: 2,
      vendorName: "VouchSafe",
      contactPerson: "Ananya Rao",
      contactInfo: "+91-9876543210",
      mailId: "ananya@vouchsafe.com",
      suppliedItems: ["₹200 Voucher"],
      status: true,
    },
    {
      id: 3,
      vendorName: "GymPromoWorks",
      contactPerson: "Ravi Shah",
      contactInfo: "+91-9876543210",
      mailId: "promos@gpw.com",
      suppliedItems: ["Gym Cap", "Gift Card"],
      status: true,
    },
  ]);

  const filteredVendors = vendors.filter((vendor) =>
    vendor.vendorName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="promo-card">
      <CardContent>
        <Typography variant="h6" className="promo-title">
          Vendor Management - Items
        </Typography>

        <TextField
          placeholder="Search"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-bar"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <img src={searchGif} alt="search" className="search-icon" />
              </InputAdornment>
            ),
          }}
        />

        <Table className="promo-table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Vendor Name</TableCell>
              <TableCell>Contact Person</TableCell>
              <TableCell>Contact Info</TableCell>
              <TableCell>Mail ID</TableCell>
              <TableCell>Supplied Items</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredVendors.map((vendor, index) => (
              <TableRow key={vendor.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{vendor.vendorName}</TableCell>
                <TableCell>{vendor.contactPerson}</TableCell>
                <TableCell>{vendor.contactInfo}</TableCell>
                <TableCell>
                  <Link
                    href={`mailto:${vendor.mailId}`}
                    underline="hover"
                    className="promo-email"
                  >
                    {vendor.mailId}
                  </Link>
                </TableCell>
                <TableCell>
                  {vendor.suppliedItems.map((item, i) => (
                    <Typography key={i} variant="body2">
                      {`${i + 1}. ${item}`}
                    </Typography>
                  ))}
                </TableCell>
                <TableCell>
                  <Switch
                    checked={vendor.status}
                    onChange={() =>
                      setVendors((prev) =>
                        prev.map((v) =>
                          v.id === vendor.id ? { ...v, status: !v.status } : v
                        )
                      )
                    }
                  />
                </TableCell>
                <TableCell>
                  <IconButton size="small" color="error">
                    <DeleteIcon />
                  </IconButton>
                  <IconButton size="small" color="primary">
                    <EditIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Box className="promo-footer">
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            className="add-btn"
          >
            Add
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PromotionalManagement;
