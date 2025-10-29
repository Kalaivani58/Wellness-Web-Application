import React from 'react';
import {
  Card,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,

 
} from '@mui/material';

import './PriceUpdateSettings.scss';

const priceUpdates = [
  {
    itemName: 'Gym Shaker Bottle',
    price: '₹1,062',
    newPrice: '₹1,132',
    updateType: 'Automated',
    description: 'Branded Bottle',
    vendor: 'FitBrand',
    date: '15/06/2025 10:30',
    status: 'Updated',
  },
  {
    itemName: '₹200 Voucher',
    price: '₹1,062',
    newPrice: '₹1,132',
    updateType: 'Manual',
    description: 'Redeem on class',
    vendor: 'VouchSafe',
    date: '15/06/2025 10:30',
    status: 'Pending',
  },
  {
    itemName: 'Gym T-Shirt',
    price: '₹1,062',
    newPrice: '₹1,132',
    updateType: 'Automated',
    description: 'XL Dry Fit',
    vendor: 'FitBrand',
    date: '15/06/2025 10:30',
    status: 'Requested',
  },
];

const StatusIndicator = ({ status }: { status: string }) => {
  const statusClass = status.toLowerCase();
  return (
    <Box className="status-cell">
      <span className={`status-dot ${statusClass}`} />
      {status}
    </Box>
  );
};

const PriceUpdateSettings:React.FC = () => {
  return (
    <Card className="price-update-card">
      <Typography variant="h6" className="price-update-title">
        Price Update - Settings
      </Typography>

      <TableContainer className="price-update-table-container">
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>Item Name</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>New Price</TableCell>
              <TableCell>Update Type</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Vendor</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Status</TableCell>
          
            </TableRow>
          </TableHead>
          <TableBody>
            {priceUpdates.map((item, index) => (
              <TableRow key={index}>
                <TableCell>{item.itemName}</TableCell>
                <TableCell>{item.price}</TableCell>
                <TableCell>{item.newPrice}</TableCell>
                <TableCell>{item.updateType}</TableCell>
                <TableCell>{item.description}</TableCell>
                <TableCell>{item.vendor}</TableCell>
                <TableCell>{item.date}</TableCell>
                <TableCell>
                  <StatusIndicator status={item.status} />
                </TableCell>
              
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box className="price-update-footer">
        
      </Box>
    </Card>
  );
};

export default PriceUpdateSettings;