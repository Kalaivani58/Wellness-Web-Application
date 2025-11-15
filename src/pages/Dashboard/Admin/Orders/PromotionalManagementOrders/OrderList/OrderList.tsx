import React from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  InputAdornment,
  Paper,
  Link,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Search,
  ArrowDropDown,
} from '@mui/icons-material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';

import './OrderList.scss';


interface OrderListProps {
    createOrder: (orderData: any, callback?: () => void) => void;
    updateOrder: (orderId: string | number, orderData: any, callback?: () => void) => void;
    fetchAllOrders: (params: any, callback: (data: any[]) => void) => void;
    fetchOrderById: (orderId: string | number, callback: (data: any) => void) => void;
}


const orders = [
  {
    sNo: 1,
    orderId: '#ORD123',
    vendorName: 'FitBrand Co.',
    deliveryDate: '29 Sep 2025',
    contactPerson: 'Arjun Mehta',
    contactInfo: '+91-9876543210',
    mailId: 'fitbrand@xyz.com',
    address: 'No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka',
    suppliedItems: 'Shaker Bottle',
    totalPrice: '₹1,062',
    quantity: 100,
    specification: '—',
    status: 'Received',
  },
  {
    sNo: 2,
    orderId: '#ORD123',
    vendorName: 'FitBrand Co.',
    deliveryDate: '29 Sep 2025',
    contactPerson: 'Arjun Mehta',
    contactInfo: '+91-9876543210',
    mailId: 'fitbrand@xyz.com',
    address: 'No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka',
    suppliedItems: 'Gym T-Shirt',
    totalPrice: '₹1,062',
    quantity: 3,
    specification: 'Size Matrix (M-50, L/20, XL-30)',
    status: 'In-transit',
  },
  {
    sNo: 3,
    orderId: '#ORD123',
    vendorName: 'FitBrand Co.',
    deliveryDate: '29 Sep 2025',
    contactPerson: 'Arjun Mehta',
    contactInfo: '+91-9876543210',
    mailId: 'fitbrand@xyz.com',
    address: 'No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka',
    suppliedItems: 'Protein Powder',
    totalPrice: '₹1,062',
    quantity: 4,
    specification: 'Unit Matrix (500g-30, 1kg-50)',
    status: 'Pending',
  },
  
];

const StatusIndicator = ({ status }: { status: string }) => {
  const statusClass = status.toLowerCase().replace('-', '');
  return (
    <Box className="list-status-cell">
      <span className={`list-status-dot ${statusClass}`} />
      {status}
    </Box>
  );
};

const OrderList: React.FC<OrderListProps> = () => {
  const [selectedDate, setSelectedDate] = React.useState<Dayjs | null>(dayjs());
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Paper className="list-container" elevation={2}>
        <Box className="list-header">
          <Box className="list-header-top">
            <Typography variant="h6" className="list-header-title">
              Order List - Items
            </Typography>
            <Box className="list-header-actions">
              <DatePicker
                label="Select Date"
                value={selectedDate}
                onChange={(newValue) => setSelectedDate(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    variant="outlined"
                    className="list-date-picker"
                  />
                )}
              />
              <Button
                variant="outlined"
                className="list-header-btn"
                endIcon={<ArrowDropDown />}
                onClick={handleClick}
              >
                Service Vendor
              </Button>
              <Menu
                id="vendor-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                MenuListProps={{
                  'aria-labelledby': 'vendor-button',
                }}
              >
                <MenuItem onClick={handleClose}>Vendor 1</MenuItem>
                <MenuItem onClick={handleClose}>Vendor 2</MenuItem>
                <MenuItem onClick={handleClose}>Vendor 3</MenuItem>
              </Menu>
            </Box>
          </Box>
          <Box className="list-header-bottom">
            <TextField
              variant="outlined"
              size="small"
              placeholder="Search"
              className="list-search-input"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </Box>

        <TableContainer className="list-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell align="center">S.No</TableCell>
                <TableCell align="center">Order ID</TableCell>
                <TableCell align="center">Vendor Name</TableCell>
                <TableCell align="center">Delivery Date</TableCell>
                <TableCell align="center">Contact Person</TableCell>
                <TableCell align="center">Contact Info</TableCell>
                <TableCell align="center">Mail ID</TableCell>
                <TableCell align="center">Address</TableCell>
                <TableCell align="center">Supplied Items</TableCell>
                <TableCell align="center">Total Price</TableCell>
                <TableCell align="center">Quantity</TableCell>
                <TableCell align="center">Specification</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="center">Reorder</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.sNo}>
                  <TableCell align="center">{order.sNo}</TableCell>
                  <TableCell align="center">
                    <Link href="#" underline="always" className="list-link">
                      {order.orderId}
                    </Link>
                  </TableCell>
                  <TableCell align="center">{order.vendorName}</TableCell>
                  <TableCell align="center">{order.deliveryDate}</TableCell>
                  <TableCell align="center">{order.contactPerson}</TableCell>
                  <TableCell align="center">{order.contactInfo}</TableCell>
                  <TableCell align="center">
                    <Link
                      href={`mailto:${order.mailId}`}
                      underline="always"
                      className="list-link"
                    >
                      {order.mailId}
                    </Link>
                  </TableCell>
                  <TableCell align="center">{order.address}</TableCell>
                  <TableCell align="center">{order.suppliedItems}</TableCell>
                  <TableCell align="center">{order.totalPrice}</TableCell>
                  <TableCell align="center">{order.quantity}</TableCell>
                  <TableCell align="center">{order.specification}</TableCell>
                  <TableCell align="center">
                    <StatusIndicator status={order.status} />
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      variant="contained"
                      className="list-reorder-button"
                      size="small"
                    >
                      Reorder
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </LocalizationProvider>
  );
};

export default OrderList;