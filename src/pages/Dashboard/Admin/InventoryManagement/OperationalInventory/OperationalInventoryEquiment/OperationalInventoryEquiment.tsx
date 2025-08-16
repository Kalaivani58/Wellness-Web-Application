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
import './OperationalInventoryEquiment.scss';

const inventoryData = [
  {
    name: 'Treadmill Pro',
    category: 'Cardio',
     image: "../../../../../../../src/assets/media/images/treadmill.jpeg",
    vendor: 'Life Fitness',
    purchaseDate: '15/06/2025',
    warrantyExpiry: '15/09/2025',
    maintenanceSchedule: '15/09/2026',
    area: 'Floor 1',
    stock: 5,
    status: 'Active',
  },
  {
    name: 'Dumbbells Set',
    category: 'Weights',
  image: "../../../../../../../src/assets/media/images/Dumbbells Set.jpeg",
    vendor: 'Rogue',
    purchaseDate: '15/06/2025',
    warrantyExpiry: '15/09/2025',
    maintenanceSchedule: '15/09/2026',
    area: 'Floor 2',
    stock: 5,
    status: 'Maintenance',
  },
  {
    name: 'Yoga Mats',
    category: 'Accessories',
    image: "../../../../../../../src/assets/media/images/Yoga Mats.jpeg",
    vendor: 'Reebok',
    purchaseDate: '15/06/2025',
    warrantyExpiry: '15/09/2025',
    maintenanceSchedule: '15/09/2026',
    area: 'Floor 2',
    stock: 20,
    status: 'Not found',
  },
];

const StatusIndicator = ({ status }: { status: string }) => {
  const statusClass = status.toLowerCase().replace(' ', '-');
  return (
    <Box className={`status-indicator ${statusClass}`}>
      <span className="status-dot" />
      {status}
    </Box>
  );
};

const OperationalInventoryEquiment: React.FC = () => {
  return (
    <Card className="inventory-card">
      <Typography variant="h6" component="h2" className="inventory-title">
        Operational Inventory - Equipment
      </Typography>
      <TableContainer component={Paper} className="table-container">
        <Table aria-label="operational inventory table">
          <TableHead>
            <TableRow className="table-header">
              <TableCell>Equipment Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Image/Video</TableCell>
              <TableCell>Vendor</TableCell>
              <TableCell>Purchase Date</TableCell>
              <TableCell>Warranty Expiry</TableCell>
              <TableCell>Maintenance Schedule</TableCell>
              <TableCell>Area</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {inventoryData.map((row) => (
              <TableRow key={row.name}>
                <TableCell component="th" scope="row">{row.name}</TableCell>
                <TableCell>{row.category}</TableCell>
                <TableCell>
                  <img src={row.image} alt={row.name} className="item-image" />
                </TableCell>
                <TableCell>{row.vendor}</TableCell>
                <TableCell>{row.purchaseDate}</TableCell>
                <TableCell>{row.warrantyExpiry}</TableCell>
                <TableCell>{row.maintenanceSchedule}</TableCell>
                <TableCell>{row.area}</TableCell>
                <TableCell>{row.stock}</TableCell>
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
      <Box className="add-button-container">
        <Button
          variant="contained"
          startIcon={<Add />}
          className="add-button"
        >
          Add
        </Button>
      </Box>
    </Card>
  );
};

export default OperationalInventoryEquiment;