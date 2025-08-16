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
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import "./OperationalManagement.scss";

interface EquipmentVendor {
  id: number;
  vendorName: string;
  contactPerson: string;
  contactInfo: string;
  mailId: string;
  category: string;
  suppliedEquipment: string[];
  warrantySupport: boolean;
  status: boolean;
}

const OperationalManagement: React.FC = () => {
  const [search, setSearch] = useState("");
  const [vendors, setVendors] = useState<EquipmentVendor[]>([
    {
      id: 1,
      vendorName: "Life Fitness India",
      contactPerson: "Arvind Rao",
      contactInfo: "+91-9876543210",
      mailId: "arvind@lifefitness.in",
      category: "Cardio",
      suppliedEquipment: ["Treadmills", "Bikes"],
      warrantySupport: true,
      status: true,
    },
    {
      id: 2,
      vendorName: "VouchSafe",
      contactPerson: "Ananya Rao",
      contactInfo: "+91-9876543210",
      mailId: "ananya@vouchsafe.com",
      category: "Weights",
      suppliedEquipment: ["Dumbbells", "Bench Press"],
      warrantySupport: false,
      status: true,
    },
    {
      id: 3,
      vendorName: "GymPromoWorks",
      contactPerson: "Ravi Shah",
      contactInfo: "+91-9876543210",
      mailId: "promos@gpw.com",
      category: "Accessories",
      suppliedEquipment: ["Yoga Mats", "Foam Rollers"],
      warrantySupport: true,
      status: true,
    },
  ]);

  const filteredVendors = vendors.filter((vendor) =>
    vendor.vendorName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="operational-card">
      <CardContent>
 
        <Typography variant="h6" className="operational-title">
          Vendor Management - Equipment
        </Typography>

 
        <TextField
          placeholder="Search"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="operational-search-bar"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                 <img src={searchGif} alt="search" className="search-icon" />
              </InputAdornment>
            ),
          }}
        />


        <Table className="operational-table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Vendor Name</TableCell>
              <TableCell>Contact Person</TableCell>
              <TableCell>Contact Info</TableCell>
              <TableCell>Mail ID</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Supplied Equipment</TableCell>
              <TableCell>Warranty Support</TableCell>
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
                  <Link href={`mailto:${vendor.mailId}`} underline="hover" className="promo-email-opr">
                    {vendor.mailId}
                  </Link>
                </TableCell>
                <TableCell>{vendor.category}</TableCell>
                <TableCell>
                  {vendor.suppliedEquipment.map((item, i) => (
                    <Typography key={i} variant="body2">
                      {`${i + 1}. ${item}`}
                    </Typography>
                  ))}
                </TableCell>
                <TableCell>{vendor.warrantySupport ? "Yes" : "No"}</TableCell>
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

  
        <Box className="operational-footer">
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

export default OperationalManagement;
