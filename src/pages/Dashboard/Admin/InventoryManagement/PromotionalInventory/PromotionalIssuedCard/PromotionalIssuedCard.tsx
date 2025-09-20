import React, { useState } from 'react';
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  TextField,
  InputAdornment,
} from '@mui/material';
import { AccessTime } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import dayjs, { Dayjs } from 'dayjs';
import './PromotionalIssuedCard.scss';
import searchGif from "../../../../../../assets/media/gif/search.gif";


interface PromotionalIssuedCardProps {
  branchId: number | null;
}

const issuedData = [
  {
    sNo: 1,
    itemName: '₹200 Voucher',
    sku: 'SKU-PRT-P02',
    issuedTo: 'Nithesh',
    purpose: 'Referral Reward',
    service: 'Wallet',
    date: '15/06/2025 10:30',
    issuedBy: 'Admin',
  },
  {
    sNo: 2,
    itemName: 'Gym Bottle',
    sku: 'SKU-GYM-SH01',
    issuedTo: 'Kalaivani',
    purpose: 'Wallet Points',
    service: 'Campaign',
    date: '15/06/2025 10:30',
    issuedBy: 'System',
  },
  {
    sNo: 3,
    itemName: 'Gym T-Shirt',
    sku: 'SKU-TSH-L-01',
    issuedTo: 'Mithun',
    purpose: 'Referral Reward',
    service: 'Campaign',
    date: '15/06/2025 10:30',
    issuedBy: 'MD',
  },
];

const PromotionalIssuedCard: React.FC<PromotionalIssuedCardProps> = ({branchId}) => {

  const [selectedDateTime, setSelectedDateTime] = useState<Dayjs | null>(dayjs());

  return (
    <Card className="issued-inventory-card">
      <Box className="issued-header">
        <TextField
          variant="outlined"
          size="small"
          placeholder="Search"
          className="search-field"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <img src={searchGif} alt="search" className="search-icon-label" />
              </InputAdornment>
            ),
          }}
        />

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DateTimePicker
            value={selectedDateTime}
            onChange={(newDate) => setSelectedDateTime(newDate)}
    
            inputFormat="DD/MM/YYYY hh:mm A"
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                className="date-select"

                placeholder="Select Date & Time"
                InputProps={{
                  ...params.InputProps,
                  startAdornment: (
                    <InputAdornment position="start">
                      <AccessTime fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: params.InputProps?.endAdornment,
                }}
              />
            )}
          />
        </LocalizationProvider>
      </Box>

      <TableContainer component={Paper} className="issued-table-container">
        <Table aria-label="issued inventory table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Item Name</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Issued to</TableCell>
              <TableCell>Purpose</TableCell>
              <TableCell>Service</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Issued By</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {issuedData.map((row) => (
              <TableRow key={row.sNo}>
                <TableCell>{row.sNo}</TableCell>
                <TableCell>{row.itemName}</TableCell>
                <TableCell>{row.sku}</TableCell>
                <TableCell>{row.issuedTo}</TableCell>
                <TableCell>{row.purpose}</TableCell>
                <TableCell>{row.service}</TableCell>
                <TableCell>{row.date}</TableCell>
                <TableCell>{row.issuedBy}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
};

export default PromotionalIssuedCard;