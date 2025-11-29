import React, { useState } from "react";
import {
  Box,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Typography,
  FormControl,
  Select,
  MenuItem,
  InputAdornment,
} from "@mui/material";
import { Sort as SortIcon } from "@mui/icons-material";
import { LocalizationProvider, DatePicker, DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import "./CancelledBookings.scss";

interface CancelledBooking {
  id: number;
  memberName: string;
  memberId: number;
  classCategory: string;
  className: string;
  trainer: string;
  sessionDateTime: Dayjs;
  cancelledDate: Dayjs;
  reason: string;
  price: string;
  planType: string;
  refund: "Yes" | "No";
}

const mockCancelledBookings: CancelledBooking[] = [
  {
    id: 1,
    memberName: "Nithish",
    memberId: 848392,
    classCategory: "Yoga",
    className: "Yoga Day",
    trainer: "Kamal",
    sessionDateTime: dayjs("2025-07-21T07:00:00"),
    cancelledDate: dayjs("2025-07-21"),
    reason: "Trainer Unavailable",
    price: "₹500",
    planType: "Plan Based",
    refund: "Yes",
  },
  {
    id: 2,
    memberName: "Kalaivani",
    memberId: 848393,
    classCategory: "HIIT Express",
    className: "Special Event",
    trainer: "Vimal",
    sessionDateTime: dayjs("2025-07-21T07:00:00"),
    cancelledDate: dayjs("2025-07-21"),
    reason: "Minimum Bookings Not Met",
    price: "₹500",
    planType: "Plan Based",
    refund: "Yes",
  },
  {
    id: 3,
    memberName: "Mithun",
    memberId: 848394,
    classCategory: "Zumba",
    className: "Zumba Session",
    trainer: "Kamal",
    sessionDateTime: dayjs("2025-07-21T07:00:00"),
    cancelledDate: dayjs("2025-07-21"),
    reason: "Trainer Unavailable",
    price: "₹500",
    planType: "Individual",
    refund: "No",
  },
];

const CancelledBookings: React.FC = () => {
  const [bookings] = useState<CancelledBooking[]>(mockCancelledBookings);
  const [sessionDateFilter, setSessionDateFilter] = useState<Dayjs | null>(null);
  const [cancelledDateFilter, setCancelledDateFilter] = useState<Dayjs | null>(null);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box className="cancelled-bookings-card">
        <Box className="cancelled-bookings-header">
          <TextField
            placeholder="Search"
            variant="outlined"
            size="small"
            className="cancelled-search-input"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <img src={searchGif} alt="Search" className="cancelled-search-gif" />
                </InputAdornment>
              ),
            }}
          />
          <Box className="cancelled-filters-container">
            <FormControl size="small" className="cancelled-filter-dropdown">
              <Select defaultValue="" displayEmpty>
                <MenuItem value="">
                  <SortIcon className="cancelled-sort-icon" /> Sort
                </MenuItem>
                <MenuItem value="asc">Ascending</MenuItem>
                <MenuItem value="desc">Descending</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" className="cancelled-filter-dropdown">
              <Select defaultValue="" displayEmpty>
                <MenuItem value="">Class Category</MenuItem>
                <MenuItem value="Yoga">Yoga</MenuItem>
                <MenuItem value="HIIT">HIIT</MenuItem>
                <MenuItem value="Zumba">Zumba</MenuItem>
              </Select>
            </FormControl>

            <DateTimePicker
              value={sessionDateFilter}
              onChange={(newDate) => setSessionDateFilter(newDate)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  className="session-date-picker"
                  inputProps={{
                    ...params.inputProps,
                    placeholder: "Session Date & Time",
                  }}
                />
              )}
            />

            <DatePicker
              value={cancelledDateFilter}
              onChange={(newDate) => setCancelledDateFilter(newDate)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  className="cancelled-date-picker"
                  inputProps={{
                    ...params.inputProps,
                    placeholder: "Cancelled Date",
                  }}
                />
              )}
            />

            <FormControl size="small" className="cancelled-filter-dropdown">
              <Select defaultValue="" displayEmpty>
                <MenuItem value="">Plan Type</MenuItem>
                <MenuItem value="Plan Based">Plan Based</MenuItem>
                <MenuItem value="Individual">Individual</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" className="cancelled-filter-dropdown">
              <Select defaultValue="" displayEmpty>
                <MenuItem value="">Refund</MenuItem>
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
        <TableContainer className="cancelled-table-container">
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Member Name</TableCell>
                <TableCell>Member ID</TableCell>
                <TableCell>Class Category</TableCell>
                <TableCell>Class Name</TableCell>
                <TableCell>Trainer</TableCell>
                <TableCell>Session Date & Time</TableCell>
                <TableCell>Cancelled Date</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Plan Type</TableCell>
                <TableCell>Refund</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.map((row, index) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    <Box className="cancelled-member-cell">
                      <Avatar className="cancelled-member-avatar">
                        {row.memberName.charAt(0)}
                      </Avatar>
                      {row.memberName}
                    </Box>
                  </TableCell>
                  <TableCell>{row.memberId}</TableCell>
                  <TableCell>{row.classCategory}</TableCell>
                  <TableCell>{row.className}</TableCell>
                  <TableCell>{row.trainer}</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <Typography variant="body2">
                        {row.sessionDateTime.format("DD/MM/YYYY")}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {row.sessionDateTime.format("hh:mm A")}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{row.cancelledDate.format("DD/MM/YYYY")}</TableCell>
                  <TableCell>{row.reason}</TableCell>
                  <TableCell>{row.price}</TableCell>
                  <TableCell>{row.planType}</TableCell>
                  <TableCell>{row.refund}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </LocalizationProvider>
  );
};

export default CancelledBookings;