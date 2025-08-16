import React from 'react';
import {
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  Box,
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';
import './PromotionalInventoryCard.scss';

// --- Sample Data for the Table ---
const inventoryData = [
  {
    itemName: 'Gym Shaker Bottle',
    sku: 'SKU-GYM-SH01',
    offerType: 'Goodie',
    image: "../../../../../../../src/assets/media/images/shaker.png",
    description: 'Branded Bottle',
    vendor: 'FitBrand',
    stock: 120,
    threshold: 20,
    status: 'Active',
  },
  {
    itemName: '₹200 Voucher',
    sku: 'SKU-PRT-P02',
    offerType: 'Voucher',
   image: "../../../../../../../src/assets/media/images/voucher.jpeg",
    description: 'Redeem on class',
    vendor: 'VouchSafe',
    stock: 80,
    threshold: 10,
    status: 'Inactive',
  },
  {
    itemName: 'Gym T-Shirt',
    sku: 'SKU-TSH-L-01',
    offerType: 'Goodie',
  image: "../../../../../../../src/assets/media/images/goodies.png",
    description: 'XL Dry Fit',
    vendor: 'FitBrand',
    stock: 60,
    threshold: 15,
    status: 'Active',
  },
];

// --- Status Indicator Component ---
const StatusIndicator = ({ status }: { status: string }) => {
  const statusClass = status.toLowerCase();
  return (
    <Box className={`promo-status-indicator ${statusClass}`}>
      <span className="promo-status-dot" />
      {status}
    </Box>
  );
};

// --- The Main Inventory Component ---
const PromotionalInventoryCard: React.FC = () => {
  return (
    <Card className="promo-inventory-card">
      <Typography variant="h6" component="h2" className="promo-inventory-title">
        Promotional Inventory - Settings
      </Typography>
      <TableContainer component={Paper} className="promo-table-container">
        <Table aria-label="promotional inventory table">
          <TableHead>
            <TableRow className="promo-table-header">
              <TableCell>Item Name</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Offer Type</TableCell>
              <TableCell>Image/Video</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Vendor</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Threshold Alert</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {inventoryData.map((row) => (
              <TableRow key={row.sku}>
                <TableCell component="th" scope="row">{row.itemName}</TableCell>
                <TableCell>{row.sku}</TableCell>
                <TableCell>{row.offerType}</TableCell>
                <TableCell>
                  <img src={row.image} alt={row.itemName} className="promo-item-image" />
                </TableCell>
                <TableCell>{row.description}</TableCell>
                <TableCell>{row.vendor}</TableCell>
                <TableCell>{row.stock}</TableCell>
                <TableCell>{row.threshold}</TableCell>
                <TableCell>
                  <StatusIndicator status={row.status} />
                </TableCell>
                <TableCell>
                  <IconButton size="small"><Edit fontSize="small" /></IconButton>
                  <IconButton size="small"><Delete fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Box className="promo-add-button-container">
        <Button
          variant="contained"
          startIcon={<Add />}
          className="promo-add-button"
        >
          Add
        </Button>
      </Box>
    </Card>
  );
};

export default PromotionalInventoryCard;